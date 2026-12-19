// Applique le thème choisi avant l'affichage (fichier séparé pour permettre une CSP sans script en ligne).
try { var t = localStorage.getItem('theme'); if (t) document.documentElement.setAttribute('data-theme', t) } catch (e) { /* ignore */ }
