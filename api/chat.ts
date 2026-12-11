import { handleChat } from "../lib/server/handle-chat";

export function OPTIONS(request: Request): Promise<Response> {
  return handleChat(request);
}

export function POST(request: Request): Promise<Response> {
  return handleChat(request);
}
