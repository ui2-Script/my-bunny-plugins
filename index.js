import { findByProps } from "@bunny/metro";
import { before } from "@bunny/patcher";

export default {
    onLoad() {
        this.queue = [];
        this.bufferSize = 3;

        this.unpatch = before("sendMessage", findByProps("sendMessage", "editMessage"), (args) => {
            const channelId = args[0];
            const message = args[1];

            if (!message || typeof message.content !== "string" || !message.content.trim()) {
                return;
            }

            this.queue.push({ channelId, message });

            if (this.queue.length > this.bufferSize) {
                const toSend = this.queue.shift();
                const originalSend = findByProps("sendMessage", "editMessage").sendMessage;
                originalSend(toSend.channelId, toSend.message);
            }

            return () => {};
        });
    },

    onUnload() {
        if (this.unpatch) this.unpatch();
    }
};
