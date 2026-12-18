// In-session project undo history; each edit transaction has one before/after snapshot.
export function createHistory({capture,restore,update,limit=25}){
 let past=[],future=[],pending=null,restoring=false;
 const render=()=>update({undo:past.length,redo:future.length});
 function begin(label='Chỉnh sửa'){if(restoring||pending)return;pending={label,before:capture()}}
 function commit(){if(!pending||restoring)return false;const tx=pending;pending=null;const after=capture();if(tx.before.signature===after.signature){render();return false}past.push({...tx,after});if(past.length>limit)past.shift();future=[];render();return true}
 function move(redo=false){if(restoring)return false;commit();const src=redo?future:past,dst=redo?past:future,tx=src.at(-1);if(!tx)return false;restoring=true;try{restore(redo?tx.after:tx.before);src.pop();dst.push(tx);return tx.label}finally{restoring=false;render()}}
 function clear(){past=[];future=[];pending=null;render()}
 render();return {begin,commit,move,clear,refresh:render,get pending(){return !!pending}};
}
