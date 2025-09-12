import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import {z} from "zod";
import {usernameValidation} from "@/schemas/signUpSchema";


const usernameQuerySchema = z.object({
    username:usernameValidation
})

export async function GET(req:Request){
    await dbConnect();

    try {
        const {searchParams} = new URL(req.url);
        const queryParams = {
            username:searchParams.get("username") || ""
        }
        // validate with zod
        const result = usernameQuerySchema.safeParse(queryParams);
        console.log(result)
        if(!result.success){
            const usernameError = result.error.format().username?._errors || [];
            return Response.json({
                success:false,
                message:usernameError?.length > 0 ? usernameError.join(',') : "Invalid username"
            } ,{status:400})

        
        }

        const {username} = result.data;
        const existingUserverifed = await UserModel.findOne({
            username,
            isverified:true
        });
        if(existingUserverifed){
            return Response.json({success:false,message:"Username is already taken"},{status:400})
        }

        return Response.json({success:true,message:"Username is available"},{status:200})


        
    } catch (error) {
        console.error("Error checking username uniqueness",error);
        return Response.json({success:false,message:"error checking username"},{status:500})
        
    }
}