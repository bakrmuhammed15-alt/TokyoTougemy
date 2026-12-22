const {app,BrowserWindow,Menu}=require('electron');
app.whenReady().then(()=>{Menu.setApplicationMenu(null);
const w=new BrowserWindow({fullscreen:true,backgroundColor:'#000',webPreferences:{nodeIntegration:true,contextIsolation:false,autoplayPolicy:'no-user-gesture-required'}});
w.loadFile('index.html');
w.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11')w.setFullScreen(!w.isFullScreen())})});
app.on('window-all-closed',()=>app.quit());
