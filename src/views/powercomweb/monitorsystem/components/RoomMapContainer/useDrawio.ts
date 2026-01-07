import { onBeforeUnmount, ref } from 'vue'
import COPY_ICON_HTML from '@/assets/icons/copy.svg?raw'
import { ErrorHandle } from '@/common/common'
import { useSystemStore } from '@/store/modules/system'
import { defHttp } from '@/utils/http/axios'

export function useDrawio(filePath: () => string, node: any, cb?: (content: string) => Promise<void>) {
  const systemStore = useSystemStore()
  const { DrawioOrigin } = systemStore.serviceConfig
  const drawioEditorUrl = `${DrawioOrigin}/?embed=1&proto=json&lang=zh&ui=dark&configure=1`
  const drawioWindow = ref<any>(null)
  const listWindow = ref<any>(null)
  const deviceListBgColor = '#0A264C'

  // -------------------------- 公共方法 --------------------------

  function decodeBase64Svg(base64: string): string {
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return new TextDecoder('utf-8').decode(bytes)
  }

  function renderDeviceTree(devices: any[]): string {
    if (!Array.isArray(devices)) return ''
    return `
      <ul class="device-tree">
        ${devices.map((item, i) => `
          <li class="device-node">
            <div class="item-line">
              <span class="item-index">${i + 1}.</span>
              <button class="copy-btn copy-name" data-copy="${item.TreeNodeName}">${COPY_ICON_HTML}</button>
              <span class="device-name">${item.TreeNodeName}</span>
              <button class="copy-btn copy-id" data-copy="${item.TreeNodeRefObjectID}">${COPY_ICON_HTML}</button>
              <span class="device-id">ID: ${item.TreeNodeRefObjectID}</span>
            </div>
            ${item.ChildTreeNodeExInfos?.length ? renderDeviceTree(item.ChildTreeNodeExInfos) : ''}
          </li>
        `).join('')}
      </ul>
    `
  }

  function createListWindowContent(themeBgColor: string): string {
    const deviceItems = renderDeviceTree(node.ChildTreeNodeExInfos)
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>设备列表</title>
        <style>
          body { margin:0; padding:0; background:${themeBgColor}; color:white; font-family:Arial; height:100vh; display:flex; flex-direction:column; }
          .header { padding:15px; border-bottom:1px solid #1f3a5f; display:flex; justify-content:space-between; align-items:center; }
          .close-btn { background:none; border:none; color:#ff4d4f; cursor:pointer; font-size:16px; }
          .list-content { overflow-y:auto; flex-grow:1; padding:10px; }
          .item-line { display:flex; align-items:center; gap:10px; }
          .item-index { font-weight:bold; width:30px; flex-shrink:0; }
          .device-name { font-weight:bold; }
          .device-id { color:#a0a0a0; font-size:0.9em; }
          .copy-btn { background:none; border:none; cursor:pointer; width:1em; height:1em; padding:0; margin:0 -5px; flex-shrink:0; }
          .copy-name { color:#1890ff; }
          .copy-id { color:#52c41a; }
          .copy-btn svg { width:100%; height:100%; display:block; }
        </style>
      </head>
      <body>
        <div class="header">
          <h3>设备列表</h3>
          <button class="close-btn" onclick="window.opener.postMessage(JSON.stringify({ event:'custom_list_closed'}),'*')">关闭</button>
        </div>
        <div class="list-content">${deviceItems}</div>
          <div id="alert_message" style="
            display:none;
            position:fixed;
            top:10px;
            right:10px;
            background:rgba(0,0,0,0.7);
            color:white;
            padding:8px 15px;
            border-radius:4px;
            z-index:9999;
            font-size:14px;
          "></div>
        <script>
          function copyText(text) {
            if (navigator.clipboard && window.isSecureContext) {
              navigator.clipboard.writeText(text)
                .then(() => showMessage('复制成功', 2000))
                .catch(err => {
                  console.error('复制失败:', err)
                  showMessage('复制失败，请手动复制', 2000)
                });
            } else {
              const textarea = document.createElement('textarea');
              textarea.value = text;
              textarea.style.position = 'fixed';
              textarea.style.left = '-9999px';
              document.body.appendChild(textarea);
              textarea.focus();
              textarea.select();
              const result = document.execCommand('copy');
              textarea.remove();
              showMessage(result ? '复制成功' : '复制失败，请手动复制', 2000);
            }
          }
          function showMessage(message, duration) {
            let messageDiv = document.getElementById('alert_message');
            // 显示消息
            messageDiv.innerText = message;
            messageDiv.style.display = 'block';
            // 设置定时器，在指定的时间后隐藏消息
            setTimeout(function() {
              messageDiv.style.display = 'none';
            }, duration);
          }
          document.querySelectorAll('.copy-btn').forEach(btn=>{
            btn.addEventListener('click', function(){
              const text=this.getAttribute('data-copy');
              if (text) copyText(text);
            });
          });
          window.addEventListener('beforeunload', ()=>{
            if(window.opener && !window.opener.closed){
              window.opener.postMessage(JSON.stringify({event:'custom_list_closed'}),'*')
            }
          });
        <\/script>
      </body>
      </html>
    `
  }

  async function loadDiagramXmlAndSend(targetWindow: Window) {
    try {
      const response: string = await defHttp.get({
        url: filePath(),
        responseType: 'text',
        headers: { Accept: 'image/svg+xml, text/xml, application/xml, text/plain' },
      }, { isTransformResponse: false })

      let xml = response
      xml = xml.replace(/fontSource=https:\/\/fonts\.googleapis\.com\/css\?family=[^;]*;/g, '')
      xml = xml.replace(/@import url\('https:\/\/fonts\.googleapis\.com\/css.*?'\);/g, '')
      targetWindow.postMessage(JSON.stringify({ action: 'load', xml, autosave: 0, format: 'svg', embedImages: 1, embedCss: 1, embedFonts: 1, modified: true }), DrawioOrigin)
    } catch (err) {
      console.error('加载 SVG/XML 失败', err)
    }
  }

  function showDrawioStatus(msg: string) {
    if (drawioWindow.value && !drawioWindow.value.closed) {
      drawioWindow.value.postMessage(
        JSON.stringify({
          action: 'status',
          message: msg,
          modified: false,
        }),
        DrawioOrigin,
      )
    }
  }

  async function saveDiagramXml(content: string) {
    try {
      await cb?.(content)
      showDrawioStatus('保存成功')
    } catch (err) {
      ErrorHandle(err)
    }
  }

  // -------------------------- 消息处理 --------------------------
  function handleExport(data: any, targetWindow: Window) {
    const base64 = data?.data?.split(',')[1]
    if (!base64) return console.error('导出数据错误')
    try {
      const svgContent = decodeBase64Svg(base64)
      saveDiagramXml(svgContent)
    } catch (err) {
      console.error('SVG 解析失败', err)
    }
    if (data.exit === 1) {
      targetWindow.postMessage(JSON.stringify({ action: 'exit' }), DrawioOrigin)
    } else {
      targetWindow.postMessage(JSON.stringify({ action: 'status', modified: false }), DrawioOrigin)
    }
  }

  function receiveMessage(event: MessageEvent<any>) {
    let data: any
    if (event.origin === DrawioOrigin) {
      try {
        data = JSON.parse(event.data)
      } catch { return }
      const targetWindow = event.source as Window
      if (!targetWindow || targetWindow.closed) return
      switch (data.event) {
        case 'configure':
          targetWindow.postMessage(JSON.stringify({
            action: 'configure',
            config: { defaultAdaptiveColors: 'simple' },
          }), DrawioOrigin)
          break
        case 'init':
          loadDiagramXmlAndSend(targetWindow)
          break
        case 'save':
          targetWindow.postMessage(JSON.stringify({
            action: 'export',
            format: 'xmlsvg',
            xml: data.xml,
            embedImages: 1,
            embedCss: 1,
            embedFonts: 1,
            border: 0,
            transparent: 1,
            scale: 1,
            theme: 'dark',
          }), DrawioOrigin)
          break
        case 'export':
          handleExport(data, targetWindow)
          break
        case 'exit':
          closeEditor()
          break
      }
    } else {
      try {
        data = JSON.parse(event.data)
      } catch { return }
      if (data.event === 'custom_list_closed') closeEditor()
    }
  }

  // -------------------------- 窗口管理 --------------------------
  function checkWindowStatus() {
    const check = () => {
      if (drawioWindow.value?.closed || listWindow.value?.closed) closeEditor()
      else setTimeout(check, 500)
    }
    setTimeout(check, 500)
  }

  function closeEditor() {
    window.removeEventListener('message', receiveMessage)
    drawioWindow.value?.close()
    drawioWindow.value = null
    listWindow.value?.close()
    listWindow.value = null
  }

  function startEdit() {
    window.addEventListener('message', receiveMessage)

    const screenW = screen.width
    const screenH = screen.height
    const drawioW = Math.round(screenW * 0.75)
    const listW = screenW - drawioW

    drawioWindow.value = window.open(drawioEditorUrl, 'drawioEditor', `width=${drawioW},height=${screenH},left=0,top=0`)
    listWindow.value = window.open('about:blank', 'deviceList', `width=${listW},height=${screenH},left=${drawioW},top=0`)

    if (listWindow.value) {
      listWindow.value.document.write(createListWindowContent(deviceListBgColor))
      listWindow.value.document.close()
    }

    checkWindowStatus()
  }

  // -------------------------- 生命周期 --------------------------
  onBeforeUnmount(() => {
    closeEditor()
  })

  return { startEdit }
}
