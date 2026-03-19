import { EventEmitter } from "node:events";

declare global {
  var chatEmitter: EventEmitter | undefined;
}

if (!global.chatEmitter) global.chatEmitter = new EventEmitter();

export const chatEmitter = global.chatEmitter as EventEmitter;