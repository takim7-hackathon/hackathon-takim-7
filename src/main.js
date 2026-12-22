import './ui/ui.css';
import './ui/ui-extra.css';
import './ui/ui-modern.css';
import './ui/ui-guide.css';
import { createApp } from './ui/app.js';

// Menü arka planı: oyunun kendi 3B sahnesinden alınmış görüntü (dosya yolu yayına göre değişir)
document.documentElement.style.setProperty('--menu-photo', `url("${new URL(`${import.meta.env.BASE_URL}menu-us.webp`, document.baseURI).href}")`);

createApp(document.getElementById('app'));
