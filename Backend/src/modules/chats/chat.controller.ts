import { NextFunction, Request, Response } from "express";
import { GenericController } from "../../core/controllers/base.controller";
import { IChat } from "./chat.model";
import { chatService } from "./chat.service";
import jwt from "jsonwebtoken";
import { responseWrapper } from "../../interfaces/wrapper/ApiResponseWrapper";
import { sendToUser } from "../../sockets/clientManager";
export class chatController extends GenericController<IChat> {
  private ChatService: chatService;
  constructor(chatService: chatService) {
    super(chatService);
    this.ChatService = chatService;
  }

  getChatSelf = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = jwt.decode(req.headers["authorization"]?.split(" ")[1] as string) as {
        id: string;
      };
      const response = await this.ChatService.getChatSelf(id);
      const mapped = response.map((c: any) => {
        const item = c.toJSON ? c.toJSON() : c;
        return {
          ...item,
          user1Id: item.user1 || item.user1Id,
          user2Id: item.user2 || item.user2Id,
        };
      });
      res.status(200).json(responseWrapper("success", "Fetched successfully", mapped));
    } catch (error) {
      next(error);
    }
  };

  createChatSelf = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = jwt.decode(req.headers["authorization"]?.split(" ")[1] as string) as {
        id: string;
      };
      req.body.user1Id = id;
      const exist = (await this.ChatService.checkExistChatUser1AndUser2(
        req.body.user1Id,
        req.body.user2Id
      )) as IChat;

      if (exist) {
        exist.status = 0;
        await exist.save();
        const fullChat = await this.ChatService.getChatByIdPopulate(exist._id as string);
        const item = (fullChat || (exist as any)).toJSON ? (fullChat || (exist as any)).toJSON() : (fullChat || exist);
        const mapped = {
          ...item,
          user1Id: item.user1 || item.user1Id,
          user2Id: item.user2 || item.user2Id,
        };
        sendToUser(id, { type: "UPDATE_CHAT", chat: mapped });
        if (req.body.user2Id) {
          sendToUser(req.body.user2Id, { type: "UPDATE_CHAT", chat: mapped });
        }
        return res.status(200).json(responseWrapper("success", "Chat already exist", mapped));
      }

      const response = (await this.ChatService.createChatSelf({
        ...req.body,
        createdAt: new Date(),
      })) as IChat;
      const chat = await this.ChatService.getChatByIdPopulate(response._id as string);
      const item = (chat || (response as any)).toJSON ? (chat || (response as any)).toJSON() : (chat || response);
      const mapped = {
        ...item,
        user1Id: item.user1 || item.user1Id,
        user2Id: item.user2 || item.user2Id,
      };
      sendToUser(id, { type: "NEW_CHAT", chat: mapped });
      if (req.body.user2Id) {
        sendToUser(req.body.user2Id, { type: "NEW_CHAT", chat: mapped });
      }
      res.status(201).json(responseWrapper("success", "Created successfully", mapped));
    } catch (error) {
      next(error);
    }
  };

  markAsReadByUserId = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = jwt.decode(req.headers["authorization"]?.split(" ")[1] as string) as {
        id: string;
      };
      await this.ChatService.markAsReadByUserId(id);
      res.status(200).json(responseWrapper("success", "Mark as read successfully"));
    } catch (error) {
      next(error);
    }
  };

  getChatByMeAndOther = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = jwt.decode(req.headers["authorization"]?.split(" ")[1] as string) as {
        id: string;
      };
      const response = await this.ChatService.checkExistChatUser1AndUser2(id, req.params.id);
      if (response) {
        const item = (response as any).toJSON ? (response as any).toJSON() : response;
        const mapped = {
          ...item,
          user1Id: item.user1 || item.user1Id,
          user2Id: item.user2 || item.user2Id,
        };
        return res.status(200).json(responseWrapper("success", "Fetched successfully", mapped));
      }
      res.status(200).json(responseWrapper("success", "Fetched successfully", null));
    } catch (error) {
      next(error);
    }
  };
}
