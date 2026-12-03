import rateLimit from "express-rate-limit";
const aiLimiter=rateLimit({
    windowMs:1*60*1000,
    limit:5,
    message:{message:"Too Many requests"},
    standardHeaders:true,
    legacyHeaders:false
});
export default aiLimiter;