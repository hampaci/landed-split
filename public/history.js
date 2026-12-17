// Read-only recovery from mined contract logs. No indexer account or paid API.
export async function recoverHistory({provider,contract,shipmentId,deploymentTransaction,checkpoint,chunkSize=5000,maxRequests=40,onProgress=()=>{}}){
 if(BigInt(await provider.send('eth_chainId',[]))!==421614n)throw Error('Arbitrum Sepolia required');
 const address=(await contract.getAddress()).toLowerCase();
 if(!Number.isSafeInteger(shipmentId)||shipmentId<1)throw Error('Invalid shipment number');
 if(!/^0x[\da-f]{64}$/i.test(deploymentTransaction))throw Error('Enter the transaction that deployed this contract');
 const birth=await provider.getTransactionReceipt(deploymentTransaction);
 if(!birth||birth.status!==1||birth.contractAddress?.toLowerCase()!==address)throw Error('Deployment receipt does not match this contract');
 const scope=address+':'+shipmentId+':'+deploymentTransaction.toLowerCase();
 let c=checkpoint?.scope===scope?structuredClone(checkpoint):{scope,fromBlock:birth.blockNumber,nextBlock:birth.blockNumber,toBlock:Number(BigInt(await provider.send('eth_blockNumber',[]))),history:[],quotes:[],complete:false};
 if(c.complete)c.toBlock=Number(BigInt(await provider.send('eth_blockNumber',[])));
 const known=new Map((c.allHistory||c.history).map(r=>[r.hash,r]));
 for(let request=0;request<maxRequests&&c.nextBlock<=c.toBlock;request++){
  const end=Math.min(c.nextBlock+chunkSize-1,c.toBlock);
  const logs=await provider.getLogs({address,fromBlock:c.nextBlock,toBlock:end});
  for(const log of logs){
   let event;try{event=contract.interface.parseLog(log)}catch{continue}if(!event)continue;
   const globalClaim=event.name==='Claimed';
   if(!globalClaim&&Number(event.args.id)!==shipmentId)continue;
   const receipt=await provider.getTransactionReceipt(log.transactionHash);
   if(!receipt||receipt.status!==1)throw Error('A mined event has no successful receipt; retry after finality');
   const row={action:globalClaim?'Claim account refund credit (across agreements)':event.name,hash:log.transactionHash,block:log.blockNumber,gas:String(receipt.gasUsed),feeWei:String(receipt.fee),status:1,source:'recovered contract event',account:globalClaim?event.args.buyer:null};
   known.set(row.hash,row);
   if(event.name==='QuoteChanged'){
    const transaction=await provider.getTransaction(log.transactionHash),call=contract.interface.parseTransaction({data:transaction.data,value:transaction.value});
    if(call&&['create','revise'].includes(call.name)){
     const quote={version:Number(event.args.version),payee:event.args.payee,termsHash:event.args.termsHash,buyers:[...call.args.buyers],shares:[...call.args.shares].map(String),hash:log.transactionHash};
     c.quotes=c.quotes.filter(q=>q.version!==quote.version);c.quotes.push(quote);
    }
   }
  }
  c.nextBlock=end+1;c.history=[...known.values()];onProgress({fromBlock:c.fromBlock,nextBlock:c.nextBlock,toBlock:c.toBlock});
 }
 c.quotes.sort((a,b)=>a.version-b.version);
 c.allHistory=[...known.values()];
 const buyers=new Set(c.quotes.flatMap(q=>q.buyers.map(a=>a.toLowerCase())));
 c.history=c.history.filter(r=>!r.account||buyers.has(r.account.toLowerCase())).sort((a,b)=>b.block-a.block);
 c.complete=c.nextBlock>c.toBlock;
 return c;
}
