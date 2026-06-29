const { Bot, webhookCallback } = require("gramy");


const bot = new Bot(process.env.BOT_TOKEN);


const CHANNEL_ID = process.env.CHANNEL_ID;


const ALLOWED_USERS = [8924642833]; 


bot.use(async (ctx, next) => {
  
  if (ctx.from && ALLOWED_USERS.includes(ctx.from.id)) {
    await next();
  } else {
    
    if (ctx.chat?.type === "private") {
      await ctx.reply("⛔ دسترسی غیرمجاز. شما اجازه استفاده از این ربات را ندارید. creator: @Bpointdexter");
    }
  }
});


bot.on(["message:text", "message:photo", "message:video", "message:document"], async (ctx) => {
  try {
    
    const savedMsg = await ctx.copyMessage(CHANNEL_ID);
    

    const textContent = ctx.message.text || ctx.message.caption || "";
    const entities = ctx.message.entities || ctx.message.caption_entities || [];
    
    
    const uniqueId = `post_${savedMsg.message_id}`;
    let resultObj = {};


    if (ctx.message.photo) {

      const photoFileId = ctx.message.photo[ctx.message.photo.length - 1].file_id;
      resultObj = {
        type: "photo",
        id: uniqueId,
        photo_file_id: photoFileId,
        title: "تصویر",
        caption: textContent,
        caption_entities: entities // 💎 جادوی Rich Text اینجاست
      };
    } else if (ctx.message.video) {
      resultObj = {
        type: "video",
        id: uniqueId,
        video_file_id: ctx.message.video.file_id,
        title: "ویدیو",
        caption: textContent,
        caption_entities: entities
      };
    } else if (ctx.message.document) {
      resultObj = {
        type: "document",
        id: uniqueId,
        document_file_id: ctx.message.document.file_id,
        title: ctx.message.document.file_name || "فایل",
        caption: textContent,
        caption_entities: entities
      };
    } else {
      // اگر پست فقط متن باشد
      resultObj = {
        type: "article",
        id: uniqueId,
        title: "📄 پست متنی",
        description: textContent.substring(0, 40) + "...", // پیش‌نمایش کوتاه
        input_message_content: {
          message_text: textContent,
          entities: entities // 💎 حفظ تمام فرمت‌های متنی
        }
      };
    }

    
    const prepared = await ctx.api.savePreparedInlineMessage({
      user_id: ctx.from.id,
      result: resultObj,
 
      allow_user_chats: true,
      allow_bot_chats: true,
      allow_group_chats: true,
      allow_channel_chats: true
    });

    // ۵. ارسال دکمه نهایی به کاربر برای شلیک پیام
    await ctx.reply(
      `✅ پست شما با موفقیت در آرشیو ثبت و غنی‌سازی شد.\n(شناسه پایه: \`${savedMsg.message_id}\`)\n\nبرای ارسال به هر چت یا گروهی، از دکمه زیر استفاده کنید:`, 
      {
        parse_mode: "MarkdownV2",
        reply_markup: {
          inline_keyboard: [
            [
              { 
                text: "🚀 اشتراک‌گذاری پست", 
                
                switch_inline_query: prepared.id 
              }
            ]
          ]
        }
      }
    );

  } catch (err) {
    console.error("Error in processing:", err);
    await ctx.reply("❌ خطایی در پردازش و غنی‌سازی رخ داد. لطفاً لاگ سرور را چک کنید.");
  }
});


module.exports = webhookCallback(bot, "http");
