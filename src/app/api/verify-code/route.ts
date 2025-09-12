import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import {z} from "zod";
import {usernameValidation} from "@/schemas/signUpSchema";


export async function POST(req:Request){
    await dbConnect();

    try {
        const {code,username} = await req.json();
     const decodedusername =  decodeURIComponent(username);
        console.log(code,decodedusername)
        const user = await UserModel.findOne({username:decodedusername});
        if(!user){
            return Response.json({success:false,message:"User not verified"},{status:404})
        }

        const isCodeValid = user.verifyCode === code 
        const isCodeExpired = new Date(user.verifyCodeExpiry) > new Date();

        if(isCodeValid && !isCodeExpired) {
            user.isverified = true;
            await user.save();
        
            return Response.json({success:true,message:"User verified successfully"},{status:200})
        }
        else if(isCodeExpired){
            return Response.json({success:false,message:"Verification code has expired "},{status:400})

        }
        else{
            return Response.json({success:false,message:"Invalid verification code"},{status:400})
        }



        // validate with zod
        
    } catch (error) {
        console.error("Error verifying code",error);
        return Response.json({success:false,message:"error verifying code"},{status:500})
        
    }
}