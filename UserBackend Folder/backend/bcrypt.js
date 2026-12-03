import bcrypt from "bcrypt"
const p="Jeethesh";
async function pa(){
    const h=await bcrypt.hash(p,10);
    console.log(h);
}
pa();