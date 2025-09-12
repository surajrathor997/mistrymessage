import dbConnect from "@/lib/dbConnect";
import bcrypt from "bcryptjs";

import { sendVerificationEmail } from "@/helpers/sendVerificationEmail";
import UserModel from "@/model/User";

export async function POST(req:Request){
    await dbConnect();

    try {
        const {username,email,password} = await req.json();
        //check if user already exists
        const existingUser = await UserModel.findOne( {
            username,
            isverified:true
        });
        if(existingUser){
            return Response.json(
                {
                    success:false,
                    message:"Username or email already exists"
                },
                {
                    status:400
                }
            )
        }
        const existingUserByEmail = await UserModel.findOne({email})
        const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();
        if(existingUserByEmail){
            if(existingUserByEmail.isverified){
                return Response.json({
                    success:false,
                    message:"Username or email already exists"
                },
                {
                    status:400
                }
            
            )}
            else{
                const hashPassword = await bcrypt.hash(password,10)
                existingUserByEmail.password = hashPassword;
                existingUserByEmail.verifyCode = verifyCode;
                existingUserByEmail.verifyCodeExpiry = new Date(Date.now() + 3600000); // 1 hour from now
                await existingUserByEmail.save();
    
            }

        }else{
            //hash password
            const hashPassword = await bcrypt.hash(password,10)
            const expiryDate = new Date(); //10 minutes from now
            expiryDate.setHours(expiryDate.getHours() + 1);

          const newuser =   new UserModel({
                    username,
                    email,
                    password:hashPassword,
                    messages:[],
                    verifyCode,
                    verifyCodeExpiry:expiryDate,
                    isAcceptingMessages:true,
                    isverified:false,
            })

            await newuser.save();
        }


        
        //send verification email
        const emailResponse = await sendVerificationEmail(
            email,
            username,
            verifyCode
        )

        if(!emailResponse.success){
            return Response.json(
                {
                    success:false,
                    message:emailResponse.message
                },
                {
                    status:500
                }
            )
        }
        return Response.json({
            success:true,
            message:"User registered successfully, please check your email for the verification code"
        }
         ,{
            status:201
        }
        
        );
        
    } catch (error) {
        console.error("Error in sign-up route:", error);
        return Response.json(
            {
                success:false,
                message:"Registration failed, please try again later."
            },
             {status:500});
        
    }
}























 