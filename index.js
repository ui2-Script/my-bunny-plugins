import { findByProps } from "@bunny/metro";
import { before } from "@bunny/patcher";

export default {
    onLoad() {
        this.queue = [];
        this.bufferSize = 3;

        this.unpatch = before("sendMessage", findByProps("sendMessage", "editMessage"), (args) => {
            const channelId = args[0];
            const message = args[1];
            
            // Only handle text messages
            if (!message || typeof message.content !== "string" || !message.content.trim()) {
                return;
            }

            // Add to queue
            this.queue.push({ channelId, message });

            // If queue exceeds buffer, send the oldest one
            if (this.queue.length > this.bufferSize) {
                const toSend = this.queue.shift();
                // Send the oldest message manually
                findByProps("sendMessage", "editMessage").sendMessage(toSend.channelId, toSend.message);
            }

            // Cancel the original send for the new message
            return () => {};
        });
    },

    onUnload() {
        if (this.unpatch) this.unpatch();
    }
};
