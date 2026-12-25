// Peer-to-peer room transport for PFC27 friend matches.
// PeerJS supplies signaling; the actual match data travels over a WebRTC data channel.
export function openPeer(){
 return new Promise((resolve,reject)=>{
  if(!window.Peer){reject(new Error('Сервис онлайн-соединения не загрузился.'));return;}
  const peer=new window.Peer();
  const timer=setTimeout(()=>{peer.destroy();reject(new Error('Не удалось открыть онлайн-комнату.'));},15000);
  peer.once('open',id=>{clearTimeout(timer);resolve({peer,id});});
  peer.once('error',error=>{clearTimeout(timer);reject(error);});
 });
}
export function waitForFriend(peer){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(new Error('Друг пока не подключился.')),120000);
  peer.once('connection',connection=>{
   connection.once('open',()=>{clearTimeout(timer);resolve(connection);});
   connection.once('error',error=>{clearTimeout(timer);reject(error);});
  });
 });
}
export function joinFriend(peer,roomId){
 return new Promise((resolve,reject)=>{
  const connection=peer.connect(roomId,{reliable:true});
  const timer=setTimeout(()=>{connection.close();reject(new Error('Не удалось подключиться к комнате. Проверь код.'));},20000);
  connection.once('open',()=>{clearTimeout(timer);resolve(connection);});
  connection.once('error',error=>{clearTimeout(timer);reject(error);});
 });
}
