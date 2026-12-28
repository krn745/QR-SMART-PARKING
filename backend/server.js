const express=require('express'),path=require('path');
const {pool,explain}=require('./config/db');
const {expire}=require('./utils/helpers');
const app=express(),front=path.join(__dirname,'..','frontend');
app.use(express.json());
app.use(express.static(path.join(front,'html')));
app.use('/css',express.static(path.join(front,'css')));
app.use('/js',express.static(path.join(front,'js')));
const hasDbConfig=Boolean(process.env.DB_HOST&&process.env.DB_USER&&process.env.DB_NAME&&process.env.SECRET);
if(hasDbConfig){
  app.use('/api',async(req,res,next)=>{await expire();next()});
  for(const name of ['auth','booking','gate','admin']) app.use('/api',require(`./routes/${name}Routes`));
}else{
  app.use('/api',require('./demoRoutes'));
}
app.use((e,req,res,next)=>{
  if(e.code==='ER_DUP_ENTRY') return res.status(409).json({error:'Already exists, or this vehicle/slot has an active booking'});
  if(!e.status) console.error(e);
  res.status(e.status||500).json({error:e.status?e.message:'Server error: '+explain(e)});
});
if(require.main===module){
  const PORT=process.env.PORT||3000;
  pool.query('SELECT 1 FROM users LIMIT 1')
    .then(()=>app.listen(PORT,()=>console.log(`MySQL connected. Open http://localhost:${PORT}`)))
    .catch(e=>{console.error('Cannot start:',explain(e));process.exit(1)});
}
module.exports=app;
