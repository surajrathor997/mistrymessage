import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import UserModel from "@/model/User";
import dbConnect from "@/lib/dbConnect";
import {User} from "next-auth";


export async function POST(req:Request){
    await dbConnect();
  const session =   await getServerSession(authOptions);
const user :User =   session?.user as User;
console.log("Session user",user)

if(!session || !session.user ){
    return Response.json({success:false,message:"Unauthorized"},{status:401})

}

const userId = user.id;
const  {acceptMessage} = await req.json();

try {
    const updatedUser = await UserModel.findByIdAndUpdate(userId,
        {isAcceptingMessages:acceptMessage},
        {new:true}

    )
    if(!updatedUser){
        return Response.json({success:false,message:"User not found"},{status:404})
    }
    return Response.json(
        {
            success:true,
            message:"Accept message updated successfully",
            updatedUser
        },{status:200})

    
} catch (error) {
    console.error("Error updating accept message",error);
    return Response.json({success:false,message:"Error updating accept message"},{status:500})
    
}





}


export async function GET(req:Request){
    await dbConnect();
    const session =   await getServerSession(authOptions);
    const user :User =   session?.user as User;
    console.log("Session user",user)
    if(!session || !session.user ){
        return Response.json({success:false,message:"Unauthorized"},{status:401})
    }

    const userId = user.id;

    try {
        const foundUser = await UserModel.findById(userId)
        if(!foundUser){
            return Response.json(
                {success:false,message:"User not found"},{status:404})
        }
    
        return Response.json(
            {
                success:true,
                message:"User found isAccepting message status",
                data:foundUser
            },
            {status:200}
        )
    } catch (error) {
        console.error("Error fetching user accept message ",error);
        return Response.json(
            {
                success:false,message:"Error fetching user accept message "
            },{status:500})
        
    }

}

