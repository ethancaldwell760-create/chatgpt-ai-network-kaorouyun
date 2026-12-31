(()=>{
  const el=id=>document.getElementById(id)
  function parse(s){return /^[0-9]{1,5}$/.test(s)&&+s>0&&+s<=65535?Number(s):0}
  let mode='win', kind='unknown', demo=false
  function render(){
    const a=parse(el('localPort').value), b=parse(el('appPort').value)
    const invalid=!!el('appPort').value&&!b
    const mismatch=a&&b&&a!==b
    el('copy').hidden=!a
    el('copy').textContent='复制命令'
    el('cmd').textContent=!a?'请填写 1 到 65535 之间的整数。':mode==='win'?
      'Get-NetTCPConnection -State Listen -LocalPort '+a+' |\n  Select-Object LocalAddress, LocalPort, OwningProcess, @{n="Process";e={(Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue).ProcessName}}':
      'lsof -nP -iTCP:'+a+' -sTCP:LISTEN'
    el('tip').textContent=mode==='win'?'在本机 PowerShell 运行，查看 Process 和 OwningProcess。':'在装有 lsof 的本机终端运行，查看 COMMAND 和 PID。'
    for(const key of ['win','unix'])el(key).setAttribute('aria-pressed',String(key===mode))
    for(const btn of document.querySelectorAll('[data-kind]'))btn.setAttribute('aria-pressed',String(kind===btn.dataset.kind))
    let heading='先核对监听进程', text='在本机运行上方只读命令，核对地址、端口、进程名称与启动时间，再选择对应结果。', link='clash-verge-rev-mixed-port-in-use.html'
    if(!a||invalid){heading=(!el('localPort').value&&!invalid)?'等待输入端口':'检查端口格式';text='请填写 1 到 65535 的十进制整数。应用端口不确定时可留空。'}
    else{
      if(kind==='other'){heading='先排除其他程序占用';text='对照最新报错的监听地址和地址族。若确有冲突，正常退出已确认不用的程序，或为两个程序分配不同的空闲端口。保存后重新查询。'}
      if(kind==='none'){heading='暂未确认有监听者';text='核对报错时间和端口。重现问题后立即复查，也要确认查询工具可用、权限足够。一次空结果不能证明端口一直空闲。'}
      if(kind==='same'){heading='核对是否重复启动';text='当前内核监听可能是正常现象。对照报错时间与进程启动时间，确认没有重复实例，再检查实际连接记录。'}
      if(mismatch){
        if(kind==='same'||kind==='unknown'){heading='两个端口不一致';link='clash-curlrc.html'}
        text='客户端设置为 '+a+'，应用仍指向 '+b+'。确认使用同一代理后，将应用设置同步到实际监听端口。'+text
      }else if(b)text+=' 两处数字一致，仍需检查监听地址和代理类型。'
    }
    el('fact').textContent=(demo?'示例 · ':'本地判断 · ')+(a?'客户端 '+a:'待填写')+(b?' / 应用 '+b:'')
    el('out').textContent=heading;el('detail').textContent=text
    el('more').href=link;el('more').textContent=link==='clash-curlrc.html'?'排查旧端口设置 →':'查看完整端口排查步骤 →'
  }
  for(const key of ['win','unix'])el(key).onclick=()=>{mode=key;render()}
  for(const key of ['localPort','appPort'])el(key).oninput=()=>{if(key==='localPort'||demo)kind='unknown';demo=false;render()}
  for(const btn of document.querySelectorAll('[data-kind]'))btn.onclick=()=>{kind=btn.dataset.kind;render()}
  el('example').onclick=()=>{el('localPort').value='17897';el('appPort').value='7897';kind='same';demo=true;render()}
  el('reset').onclick=()=>{el('localPort').value=el('appPort').value='';kind='unknown';demo=false;render();el('localPort').focus()}
  el('copy').onclick=async()=>{if(!parse(el('localPort').value))return;try{await navigator.clipboard.writeText(el('cmd').textContent);el('copy').textContent='已复制'}catch{el('copy').textContent='请手动选择命令复制'}}
  render()
})()
