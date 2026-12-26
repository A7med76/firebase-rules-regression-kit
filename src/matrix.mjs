/** Run sequential access-control cases; infrastructure errors cannot count as permission denials. */
export async function runMatrix(cases) {
  if (!Array.isArray(cases) || cases.length === 0) throw new TypeError('Expected non-empty case array');
  const ids = new Set();
  for (const c of cases) {
    if (!c || typeof c.id !== 'string' || !c.id.trim() || typeof c.operation !== 'function') throw new TypeError('Each case needs an id and operation');
    if (ids.has(c.id)) throw new Error(`Duplicate case id: ${c.id}`);
    if (!['allow','deny'].includes(c.expected)) throw new TypeError('Expected allow or deny');
    ids.add(c.id);
  }
  const rows=[];
  for (const {id,expected,operation} of cases) {
    let actual='allow', errorCode=null;
    try { await operation(); }
    catch (err) {
      const code=typeof err?.code==='string'?err.code:null;
      if (['permission-denied','firestore/permission-denied','storage/unauthorized'].includes(code)) actual='deny';
      else actual='error';
      errorCode=code;
    }
    rows.push({id,expected,actual,status:actual==='error'?'ERROR':actual===expected?'PASS':'FAIL',errorCode});
  }
  return rows;
}
export function summarize(rows) {
  const totals={total:rows.length,pass:0,fail:0,error:0};
  for(const row of rows) {
    if (!['PASS','FAIL','ERROR'].includes(row.status)) throw new TypeError('Invalid row status');
    totals[row.status.toLowerCase()]++;
  }
  return totals;
}
/** Guard example before initializing SDKs. Never accept production identifiers or remote endpoints. */
export function requireLocalDemo(projectId, ...endpoints) {
  if(typeof projectId!=='string'||!/^demo-[a-z0-9-]+$/.test(projectId)) throw new Error('Use a demo- project id');
  if(endpoints.length<2) throw new Error('Both emulator endpoints are required');
  for(const endpoint of endpoints) {
    const match=typeof endpoint==='string'&&/^(127\.0\.0\.1|localhost):(\d{1,5})$/.exec(endpoint);
    if(!match||Number(match[2])<1||Number(match[2])>65535) throw new Error('Explicit loopback emulator endpoint required');
  }
}
