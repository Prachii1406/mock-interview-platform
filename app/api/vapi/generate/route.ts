import {generateText} from "ai";
import {google} from "@ai-sdk/google";
import { getRandomInterviewCover } from "@/lib/utils";
import { db } from "@/firebase/admin";
export async function GET(){
    return Response.json({success:true,data:'THANK YOU!'},{status:200});
}
//post route responsible to gget questions from gemini and saving that in new interview
export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization");

  if (!authHeader || authHeader !== `Bearer ${process.env.VAPI_SECRET}`) {
    return Response.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

    const {type,role,level,techstack,amount,userid}=await request.json();
    try {
        const {text:questions} = await generateText({
            model:google('gemini-2.5-flash-lite'),
            prompt:`Prepare questions for a job interview.
        The job role is ${role}.
        The job experience level is ${level}.
        The tech stack used in the job is: ${techstack}.
        The focus between behavioural and technical questions should lean towards: ${type}.
        The amount of questions required is: ${amount}.
        Please return only the questions, without any additional text.
        The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.
        Return the questions formatted like this:
        ["Question 1", "Question 2"]
    `,
        });
        const interview={
            role, type, level, 
            techstack: techstack.split(','),
            questions:JSON.parse(questions),
            userId:userid,
            finalized:true,
            coverImage:getRandomInterviewCover(),
            createdAt: new Date().toISOString()
        }
        await db.collection("interviews").add(interview);
        return Response.json({success:true},{status:200})


    } catch (error) {
        console.error(error);
        return Response.json({success:false,error},{status:500})
    }
}
//how we will generate text that our vapi ai agent will use next js ai sdk makes it easy to destucture text
// import { generateObject } from "ai";
// import { google } from "@ai-sdk/google";
// import { z } from "zod";
// import { db } from "@/firebase/admin";
// import { getRandomInterviewCover } from "@/lib/utils";

// const QuestionSchema = z.object({
//   questions: z.array(z.string())
// });

// export async function POST(request: Request) {
//   try {
//     const { type, role, level, techstack, amount, userid } =
//       await request.json();

//     // 🛑 Basic validation
//     if (!role || !level || !techstack || !amount) {
//       return Response.json(
//         { success: false, message: "Missing required fields" },
//         { status: 400 }
//       );
//     }

//     // 🛑 Simple per-user throttle (5 mins)
//     const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

//     const existing = await db
//       .collection("interviews")
//       .where("userId", "==", userid)
//       .where("createdAt", ">", fiveMinutesAgo)
//       .get();

//     if (!existing.empty) {
//       return Response.json(
//         {
//           success: false,
//           message: "Please wait before generating another interview."
//         },
//         { status: 429 }
//       );
//     }

//     // ✅ AI generation
//     const { object } = await generateObject({
//       model: google("gemini-2.5-flash-lite"), // safer than 2.0-lite free tier
//       schema: QuestionSchema,
//       temperature: 0.4,
//       maxRetries: 1,
//       prompt: `
// Generate ${amount} ${type} interview questions.

// Role: ${role}
// Level: ${level}
// Tech Stack: ${techstack}

// Rules:
// - Only questions
// - No special characters
// `
//     });

//     const interview = {
//       role,
//       type,
//       level,
//       techstack: techstack.split(","),
//       questions: object.questions,
//       userId: userid,
//       finalized: true,
//       coverImage: getRandomInterviewCover(),
//       createdAt: new Date().toISOString()
//     };

//     await db.collection("interviews").add(interview);

//     return Response.json({ success: true }, { status: 200 });

//   } catch (error: any) {
//     console.error("AI ERROR:", error?.message);

//     // 🚨 Handle quota exceeded properly
//     if (error?.statusCode === 429) {
//       return Response.json(
//         {
//           success: false,
//           message:
//             "AI quota exceeded. Please try again later or upgrade billing."
//         },
//         { status: 429 }
//       );
//     }

//     return Response.json(
//       { success: false, message: "Something went wrong" },
//       { status: 500 }
//     );
//   }
// }