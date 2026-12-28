const { contextBridge, ipcRenderer } = require('electron');
const nomes = ['pronta', 'entrar', 'google', 'cancelar', 'criar', 'recuperar', 'trocar', 'repetir', 'sair', 'acao'];
contextBridge.exposeInMainWorld('beemotion', { ...Object.fromEntries(nomes.map((n) => [n, (...a) => ipcRenderer.invoke(n, ...a)])), aoMudar: (f) => ipcRenderer.on('tela', (_, d) => f(d)) });
