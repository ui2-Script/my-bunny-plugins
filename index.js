
import { findByProps } from "@bunny/metro";
import { instead } from "@bunny/patcher";

export default {
    onLoad() {
        this.queue = [];
        this.bufferSize = 3;

        const messageModule = findByProps("sendMessage", "editMessage");

        if (!messageModule || typeof messageModule.sendMessage !== "function") {
            console.error("[Message Buffer] sendMessage module not found.");
            return;
        }

        this.unpatch = instead(
            messageModule,
            "sendMessage",
            ({ args, original }) => {
                const [channelId, message] = args;

                if (
                    !message ||
                    typeof message.content !== "string" ||
                    !message.content.trim()
                ) {
                    return original(...args);
                }

                this.queue.push(args);

                if (this.queue.length > this.bufferSize) {
                    const oldest = this.queue.shift();
                    return original(...oldest);
                }

                return undefined;
            }
        );
    },

    onUnload() {
        if (this.unpatch) {
            this.unpatch();
            this.unpatch = null;
        }

        this.queue = [];
    }
};
