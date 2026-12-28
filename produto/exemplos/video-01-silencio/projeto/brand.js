const C={creme:'#FFF1D8',mostarda:'#FFBE2E',vermelho:'#E8432B',tinta:'#2A1710'};
const BRAND={fontes:{titulo:'Cap'},legenda:{peso:400,cor:C.creme,destaque:C.mostarda,sombra:'none'}};
fonteLocal('Cap','cap.woff2','400');
const IM={};
const NOMES='sala_limpa buraco quadro frente poltrona_vazia p_01_dormindo p_02_ronco p_03_susto p_04_travesseiro p_05_grito p_06_caixa p_07_caixa_aberta p_08_maos p_09_colocando p_10_paz p_11_espia p_12_levanta nestor_13_close nestor_14_close_paz nestor_15_close_espia vizinha_furadeira vizinha_vergonha vizinho_trombone vizinho_vergonha cachorro_latindo cachorro_sentado turma_dormindo fone_inteiro parte_almofada parte_alto_falante parte_placa parte_concha broca poeira caixa tj0 tj1 tj2 tj3 tj4 tj5 tj6 tj7'.split(' ');
NOMES.forEach(n=>CSSP.push(new Promise((r,e)=>{const i=new Image();i.onload=()=>i.decode().then(r,r);i.onerror=()=>{console.error('imagem',n);r()};i.src=asset(n+'.png');IM[n]=i})));
