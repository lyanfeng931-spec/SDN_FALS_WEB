//本机IP 获取
export function GetIP() {
  const localIP = window.location.hostname;//打包使用
  //const localIP = '192.168.10.234'; //开发使用
  return localIP;
}