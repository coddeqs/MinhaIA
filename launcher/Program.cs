using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Threading;
using System.Windows.Forms;

namespace MinhaIALauncher
{
    internal static class Program
    {
        private const string MutexName = "Global\\MinhaIA_Desktop_App_Mutex";
        private const string AppUrl = "http://127.0.0.1:3030";
        private const string HealthUrl = "http://127.0.0.1:3030/api/health";

        private static Process _nodeProcess;
        private static Process _browserProcess;
        private static NotifyIcon _trayIcon;
        private static ApplicationContext _appContext;
        private static Control _uiMarshaler;
        private static bool _shuttingDown;

        [STAThread]
        private static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            bool createdNew;
            using (Mutex instanceMutex = new Mutex(true, MutexName, out createdNew))
            {
                if (!createdNew)
                {
                    LaunchBrowserWindow();
                    return;
                }

                string baseDir = AppDomain.CurrentDomain.BaseDirectory;
                string serverScript = Path.Combine(baseDir, "server.mjs");
                if (!File.Exists(serverScript))
                {
                    MessageBox.Show(
                        "Arquivo server.mjs não encontrado ao lado de MinhaIA.exe:\n" + serverScript,
                        "MinhaIA — Erro de Inicialização",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Error
                    );
                    return;
                }

                string distDir = Path.Combine(baseDir, "dist");
                if (!Directory.Exists(distDir))
                {
                    MessageBox.Show(
                        "Pasta dist/ não encontrada. Execute 'npm run build' antes de abrir o aplicativo.",
                        "MinhaIA — Build Ausente",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Warning
                    );
                    return;
                }

                if (!IsServerAlive())
                {
                    string nodePath = ResolveNodeExecutable();
                    if (string.IsNullOrEmpty(nodePath))
                    {
                        MessageBox.Show(
                            "Node.js (node.exe) não encontrado no PATH ou em C:\\Program Files\\nodejs\\node.exe.",
                            "MinhaIA — Node.js Necessário",
                            MessageBoxButtons.OK,
                            MessageBoxIcon.Error
                        );
                        return;
                    }

                    if (!StartNodeServer(nodePath, baseDir, serverScript))
                    {
                        return;
                    }

                    if (!WaitForServerReady(8000))
                    {
                        StopNodeServer();
                        MessageBox.Show(
                            "O servidor local da MinhaIA não respondeu em http://127.0.0.1:3030 dentro do tempo esperado.",
                            "MinhaIA — Timeout",
                            MessageBoxButtons.OK,
                            MessageBoxIcon.Error
                        );
                        return;
                    }
                }

                _uiMarshaler = new Control();
                _uiMarshaler.CreateControl();

                SetupTrayIcon(baseDir);

                _browserProcess = LaunchBrowserWindow();
                if (_browserProcess != null)
                {
                    _browserProcess.EnableRaisingEvents = true;
                    _browserProcess.Exited += delegate
                    {
                        ShutdownFromAnyThread();
                    };
                }

                _appContext = new ApplicationContext();
                Application.ApplicationExit += delegate
                {
                    Cleanup();
                };

                Application.Run(_appContext);
            }
        }

        private static string ResolveNodeExecutable()
        {
            string[] candidates = new string[]
            {
                "C:\\Program Files\\nodejs\\node.exe",
                "C:\\Program Files (x86)\\nodejs\\node.exe"
            };

            string pathEnv = Environment.GetEnvironmentVariable("PATH") ?? string.Empty;
            string[] pathDirs = pathEnv.Split(';');
            foreach (string dir in pathDirs)
            {
                if (string.IsNullOrEmpty(dir)) continue;
                try
                {
                    string full = Path.Combine(dir.Trim(), "node.exe");
                    if (File.Exists(full)) return full;
                }
                catch
                {
                }
            }

            foreach (string candidate in candidates)
            {
                if (File.Exists(candidate)) return candidate;
            }

            return null;
        }

        private static bool StartNodeServer(string nodePath, string baseDir, string serverScript)
        {
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo();
                psi.FileName = nodePath;
                psi.Arguments = "\"" + serverScript + "\"";
                psi.WorkingDirectory = baseDir;
                psi.UseShellExecute = false;
                psi.CreateNoWindow = true;
                psi.WindowStyle = ProcessWindowStyle.Hidden;

                _nodeProcess = Process.Start(psi);
                return _nodeProcess != null;
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Falha ao iniciar o servidor MinhaIA:\n" + ex.Message,
                    "MinhaIA — Erro",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return false;
            }
        }

        private static bool IsServerAlive()
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(HealthUrl);
                req.Method = "GET";
                req.Timeout = 800;
                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    return resp.StatusCode == HttpStatusCode.OK;
                }
            }
            catch
            {
                return false;
            }
        }

        private static bool WaitForServerReady(int timeoutMs)
        {
            Stopwatch sw = Stopwatch.StartNew();
            while (sw.ElapsedMilliseconds < timeoutMs)
            {
                if (_nodeProcess != null && _nodeProcess.HasExited)
                {
                    return false;
                }
                if (IsServerAlive())
                {
                    return true;
                }
                Thread.Sleep(150);
            }
            return false;
        }

        private static string ResolveAppBrowser()
        {
            string[] browserCandidates = new string[]
            {
                "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
                "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
                Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "Google\\Chrome\\Application\\chrome.exe"
                ),
                "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
                "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe"
            };

            foreach (string path in browserCandidates)
            {
                if (!string.IsNullOrEmpty(path) && File.Exists(path))
                {
                    return path;
                }
            }
            return null;
        }

        private static Process LaunchBrowserWindow()
        {
            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            string profileDir = Path.Combine(baseDir, ".runtime", "app-profile");
            Directory.CreateDirectory(profileDir);

            string browserExe = ResolveAppBrowser();
            if (!string.IsNullOrEmpty(browserExe))
            {
                try
                {
                    ProcessStartInfo psi = new ProcessStartInfo();
                    psi.FileName = browserExe;
                    psi.Arguments = string.Format(
                        "--app={0} --window-size=1440,900 --user-data-dir=\"{1}\" --no-first-run --no-default-browser-check",
                        AppUrl,
                        profileDir
                    );
                    psi.UseShellExecute = false;
                    return Process.Start(psi);
                }
                catch
                {
                }
            }

            try
            {
                ProcessStartInfo fallback = new ProcessStartInfo();
                fallback.FileName = AppUrl;
                fallback.UseShellExecute = true;
                Process.Start(fallback);
            }
            catch
            {
            }

            return null;
        }

        private static void SetupTrayIcon(string baseDir)
        {
            Icon appIcon = null;
            try
            {
                appIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            }
            catch
            {
            }

            ContextMenu menu = new ContextMenu();
            menu.MenuItems.Add("Abrir MinhaIA", delegate
            {
                LaunchBrowserWindow();
            });
            menu.MenuItems.Add("Abrir Pasta Desktop/Projetos", delegate
            {
                try
                {
                    DirectoryInfo parent = Directory.GetParent(baseDir.TrimEnd('\\'));
                    string targetFolder = parent != null ? parent.FullName : baseDir;
                    Process.Start("explorer.exe", "\"" + targetFolder + "\"");
                }
                catch
                {
                }
            });
            menu.MenuItems.Add("-");
            menu.MenuItems.Add("Encerrar MinhaIA", delegate
            {
                ShutdownFromAnyThread();
            });

            _trayIcon = new NotifyIcon();
            _trayIcon.Icon = appIcon ?? SystemIcons.Application;
            _trayIcon.Text = "MinhaIA — Rede Neural & Fábrica Datechnologia";
            _trayIcon.ContextMenu = menu;
            _trayIcon.Visible = true;
            _trayIcon.DoubleClick += delegate
            {
                LaunchBrowserWindow();
            };
        }

        private static void ShutdownFromAnyThread()
        {
            if (_shuttingDown) return;
            _shuttingDown = true;

            if (_uiMarshaler != null && _uiMarshaler.IsHandleCreated && _uiMarshaler.InvokeRequired)
            {
                try
                {
                    _uiMarshaler.BeginInvoke((MethodInvoker)delegate
                    {
                        Cleanup();
                        if (_appContext != null) _appContext.ExitThread();
                        else Application.Exit();
                    });
                    return;
                }
                catch
                {
                }
            }

            Cleanup();
            if (_appContext != null) _appContext.ExitThread();
            else Application.Exit();
        }

        private static void StopNodeServer()
        {
            try
            {
                if (_nodeProcess != null && !_nodeProcess.HasExited)
                {
                    _nodeProcess.Kill();
                    _nodeProcess.WaitForExit(1500);
                }
            }
            catch
            {
            }
        }

        private static void Cleanup()
        {
            StopNodeServer();
            if (_trayIcon != null)
            {
                _trayIcon.Visible = false;
                _trayIcon.Dispose();
                _trayIcon = null;
            }
        }
    }
}
