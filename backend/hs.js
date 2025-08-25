const bcrypt = require("bcryptjs");


async function run (pass){
   const pss = await bcrypt.hash(pass, 10);
   console.log(pss);
   
}

run("testpass")


// $2b$10$Fq8nkKjpnMbYRzhz04OJz.aafrFSyiuM3FcjnHMF8z3rEHkKCZMPy