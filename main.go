// ESS Learning : petit serveur local qui embarque le site (dossier docs)
// et l'ouvre dans le navigateur. Les téléphones du même réseau Wi-Fi
// peuvent s'y connecter via l'adresse IP du PC.
package main

import (
	"embed"
	"encoding/json"
	"fmt"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"runtime"
	"strings"
	"time"
)

//go:embed docs
var site embed.FS

const preferredPort = 8765

func lanIPs() []string {
	var out []string
	ifaces, err := net.Interfaces()
	if err != nil {
		return out
	}
	for _, ifc := range ifaces {
		if ifc.Flags&net.FlagUp == 0 || ifc.Flags&net.FlagLoopback != 0 {
			continue
		}
		name := strings.ToLower(ifc.Name)
		if strings.Contains(name, "vmware") || strings.Contains(name, "virtualbox") || strings.Contains(name, "vethernet") || strings.Contains(name, "docker") || strings.Contains(name, "wsl") {
			continue
		}
		addrs, _ := ifc.Addrs()
		for _, a := range addrs {
			ipn, ok := a.(*net.IPNet)
			if !ok {
				continue
			}
			ip := ipn.IP.To4()
			if ip == nil || ip.IsLinkLocalUnicast() {
				continue
			}
			out = append(out, ip.String())
		}
	}
	return out
}

func openBrowser(url string) {
	var cmd *exec.Cmd
	switch runtime.GOOS {
	case "windows":
		cmd = exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
	case "darwin":
		cmd = exec.Command("open", url)
	default:
		cmd = exec.Command("xdg-open", url)
	}
	_ = cmd.Start()
}

func main() {
	sub, err := fs.Sub(site, "docs")
	if err != nil {
		fmt.Println("Erreur :", err)
		return
	}

	ln, err := net.Listen("tcp", fmt.Sprintf("0.0.0.0:%d", preferredPort))
	if err != nil {
		ln, err = net.Listen("tcp", "0.0.0.0:0")
		if err != nil {
			fmt.Println("Impossible d'ouvrir un port réseau :", err)
			fmt.Println("Appuie sur Entrée pour quitter.")
			fmt.Scanln()
			return
		}
	}
	port := ln.Addr().(*net.TCPAddr).Port

	mux := http.NewServeMux()
	mux.HandleFunc("/api/info", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		_ = json.NewEncoder(w).Encode(map[string]any{"port": port, "lan": lanIPs()})
	})
	files := http.FileServer(http.FS(sub))
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if strings.HasSuffix(r.URL.Path, ".webmanifest") {
			w.Header().Set("Content-Type", "application/manifest+json")
		}
		w.Header().Set("Cache-Control", "no-cache")
		files.ServeHTTP(w, r)
	})

	local := fmt.Sprintf("http://localhost:%d/", port)
	fmt.Println("==============================================")
	fmt.Println("  ESS Learning – Batteries, de la cellule au réseau")
	fmt.Println("==============================================")
	fmt.Println()
	fmt.Println("  Sur ce PC        :", local)
	ips := lanIPs()
	if len(ips) > 0 {
		fmt.Println("  Sur un téléphone (même Wi-Fi) :")
		for _, ip := range ips {
			fmt.Printf("     http://%s:%d/\n", ip, port)
		}
		fmt.Println("  (ou clique sur « Ouvrir sur mobile » dans la page pour afficher un QR code)")
	}
	fmt.Println()
	fmt.Println("  Si Windows demande l'autorisation du pare-feu, autorise les réseaux privés.")
	fmt.Println("  Ferme cette fenêtre pour arrêter l'application.")
	fmt.Println()

	go func() {
		time.Sleep(400 * time.Millisecond)
		if len(os.Args) < 2 || os.Args[1] != "--no-browser" {
			openBrowser(local)
		}
	}()

	if err := http.Serve(ln, mux); err != nil {
		fmt.Println("Serveur arrêté :", err)
		fmt.Println("Appuie sur Entrée pour quitter.")
		fmt.Scanln()
	}
}
