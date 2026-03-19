import { type LoaderFunctionArgs } from "react-router";
import { chatEmitter } from "~/lib/event-emitter.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const stream = new ReadableStream({
    start(controller) {
      chatEmitter.on("message", (newMessage) => {
        const data = JSON.stringify(newMessage);
        controller.enqueue(new TextEncoder().encode(`data: ${data}\n\n`));
      });

      request.signal.addEventListener("abort", () => {
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
