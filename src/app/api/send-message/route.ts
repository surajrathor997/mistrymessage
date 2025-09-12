import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { Message } from "@/model/User";
import { success } from "zod";

export async function POST(req:Request) {
    await dbConnect()

    const {username, content} = await req.json()

    try {
        const user = await UserModel.findOne({username})
        if(!user){
            return Response.json(
                {
                    success:false,
                    message:"user not found",

                },{status:404}
            )
        }
        // is user accepting messages
        if(!user.isAcceptingMessages){
             return Response.json(
                {
                    success:false,
                    message:"user is not accepte the message",

                },{status:403}
            )
            
        }

        const newMessage = {content,createdAt:new Date()}
        user.messages.push(newMessage as Message)
        await user.save()

         return Response.json(
                {
                    success:true,
                    message:"Message send successfully ",

                },{status:200}
            )
        
    } catch (error) {
        console.log("An unexpected error occured ",error)
         return Response.json(
                {
                    success:false,
                    message:"Not Authanticated",

                },{status:500}
            )

        
    }
    
}
