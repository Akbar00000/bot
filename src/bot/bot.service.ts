import { Injectable } from '@nestjs/common';
import TelegramBot from 'node-telegram-bot-api';


const TOKEN = '8294870757:AAHVrMd-Ft4pnE52_OTpccGK6lGXcSxklQ0';

interface UserData {
  score: number;
  count: number;
  currentAnswer?: number;
}

@Injectable()
export class BotService {
  private bot: TelegramBot;
  private users: Record<number, UserData> = {};

  constructor() {
    this.bot = new TelegramBot(TOKEN, { polling: true });
    this.handleMessages();
  }


  private generateExample() {
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    const op = ['+', '-', '*'][Math.floor(Math.random() * 3)];
    const question = `${a} ${op} ${b}`;
    const answer = eval(question);
    return { question, answer };
  }


  private handleMessages() {
  
    this.bot.onText(/\/start/, (msg) => {
      const chatId = msg.chat.id;
      this.users[chatId] = { score: 0, count: 0 };
      this.bot.sendMessage(chatId, " Salom! Siz Akbarni botiga Hush kelisiz Boshlaymizmi? Quyidagi misollarni yeching:");
      this.sendExample(chatId);
    });

  
    this.bot.on('message', (msg) => {
      const chatId = msg.chat.id;
      const text = msg.text?.trim()?.toLowerCase();

      if (!this.users[chatId]) return;
      const user = this.users[chatId];

     
      if (user.count > 0 && user.count <= 10 && !isNaN(Number(text))) {
        const answer = Number(text);

        if (answer === user.currentAnswer) {
          user.score++;
          this.bot.sendMessage(chatId, " To'g'ri!");
        } else {
          this.bot.sendMessage(chatId, ` Noto'g'ri! To‘g‘ri javob: ${user.currentAnswer}`);
        }

        this.sendExample(chatId);
      }

     
      else if (user.count === -1) {
        if (['ha', 'да', 'yes'].includes(text)) {
          this.users[chatId] = { score: 0, count: 0 };
          this.sendExample(chatId);
        } else if (["yo'q", 'нет', 'no'].includes(text)) {
          this.bot.sendMessage(chatId, "Yaxshi, xayr ");
          delete this.users[chatId];
        } else {
          this.bot.sendMessage(chatId, "Iltimos, 'ha' yoki 'yo‘q' deb yozing 🙂");
        }
      }
    });
  }

 
  private sendExample(chatId: number) {
    const user = this.users[chatId];

    if (user.count >= 5) {
      this.bot.sendMessage(chatId, ` Siz 5 ta misoldan ${user.score} tasini to‘g‘ri yechdingiz.`);
      this.bot.sendMessage(chatId, "Yana savollar bormi? (ha/yo‘q)");
      user.count = -1;
      return;
    }

    const { question, answer } = this.generateExample();
    user.currentAnswer = answer;
    user.count++;
    this.bot.sendMessage(chatId, ` Misol ${user.count}: ${question} = ?`);
  }
}
