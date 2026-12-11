import { findByProps } from "@bunny/metro";
import { instead } from "@bunny/patcher";

export default {
    onLoad() {
        this.queue = [];
        this.bufferSize = 3;

        this.unpatch = instead("sendMessage", findByProps("sendMessage", "editMessage"), (args) => {
            const [channelId, message] = args;
            
            if (typeof message.content !== "string" || !message.content.trim()) {
                return;
            }

            this.queue.push({ channelId, message });

            if (this.queue.length > this.bufferSize) {
                const toSend = this.queue.shift();
                return findByProps("sendMessage", "editMessage").sendMessage(toSend.channelId, toSend.message);
            } else {
                return new Promise(() => {});
            }
        });
    },

    onUnload() {
        if (this.unpatch) this.unpatch();
    }
};
