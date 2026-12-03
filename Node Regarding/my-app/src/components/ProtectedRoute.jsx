import {Navigate} from "react-router-dom";
export default function ProtectedRoute(){
    const isAuth=false;
    if(!isAuth){
        return <Navigate to="/login"replace/>
    }
    return Children;
}