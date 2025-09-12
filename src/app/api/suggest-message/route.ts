// import { openai } from '@ai-sdk/openai';
// import { streamText, UIMessage, convertToModelMessages } from 'ai';

// // Example usage in an edge-compatible handler:
// export async function POST(req: Request) {
//   try {
//     const { messages }: { messages: UIMessage[] } = await req.json();

//     const result = streamText({
//       model: openai('gpt-4o'), // Edge-compatible OpenAI model call
//       messages: convertToModelMessages(messages),
//     });

//     return result.toUIMessageStreamResponse();
//   } catch (error) {
//     return new Response(
//       JSON.stringify(
//         {
//           success: false,
//           message: 'Failed to generate suggestion',
//           error: (error as Error).message
//         }),
//       { status: 500, headers: { 'Content-Type': 'application/json' } }
//     );
//   }
// }










import { NextResponse } from 'next/server';
import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!, // apna API key env mai rakho
});

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    // OpenAI se streaming response create karo
    const response = await openai.completions.create({
      model: 'gpt-3.5-turbo-instruct', // ya 'gpt-4o-mini' agar supported hai
      max_tokens: 100,
      prompt,
      stream: true,
    });

    // Stream the response directly to the client using a ReadableStream
    const stream = new ReadableStream({
      async start(controller) {
        for await (const chunk of response) {
          const text = chunk.choices?.[0]?.text ?? '';
          controller.enqueue(new TextEncoder().encode(text));
        }
        controller.close();
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });
  } catch (error: any) {
    if (error && typeof error === 'object') {
      const { name, status, headers, message } = error;
      return NextResponse.json({ name, status, headers, message }, { status });
    } else {
      console.error('An unexpected error occurred:', error);
      throw error;
    }
  }
}

