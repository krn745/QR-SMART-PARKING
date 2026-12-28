const mysql=require('mysql2/promise'),crypto=require('crypto');
const ssl=process.env.DB_SSL==='true'?{minVersion:'TLSv1.2',rejectUnauthorized:process.env.DB_SSL_REJECT_UNAUTHORIZED!=='false'}:undefined;
const cfg={host:process.env.DB_HOST,port:Number(process.env.DB_PORT||3306),user:process.env.DB_USER,password:process.env.DB_PASSWORD,...(ssl?{ssl}:{})};
const pool=mysql.createPool({...cfg,database:process.env.DB_NAME});
const q=async(sql,p=[],c=pool)=>(await c.execute(sql,p))[0];
async function tx(work){
  const c=await pool.getConnection();
  try{await c.beginTransaction();const r=await work(c);await c.commit();return r}
  catch(e){await c.rollback();throw e}finally{c.release()}
}
const hash=(p,s=crypto.randomBytes(16).toString('hex'))=>s+':'+crypto.scryptSync(p,s,32).toString('hex');
const hints={ER_ACCESS_DENIED_ERROR:'Wrong DB_USER or DB_PASSWORD in .env',ECONNREFUSED:'MySQL is not running. Start its service',ER_BAD_DB_ERROR:'Run: npm run setup',ER_NO_SUCH_TABLE:'Run: npm run setup'};
const explain=e=>hints[e.code]||`${e.code||''} ${e.message}`;
module.exports={mysql,cfg,pool,q,tx,hash,explain};
