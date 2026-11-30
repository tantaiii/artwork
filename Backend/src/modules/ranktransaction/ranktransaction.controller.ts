import { IRankTransaction } from "./ranktransaction.model";
import { GenericController } from "../../core/controllers/base.controller";
import { RankTransactionService } from "./ranktransaction.service";
import { Request, Response } from "express";
import { responseWrapper } from "../../interfaces/wrapper/ApiResponseWrapper";
import jwt from "jsonwebtoken";

export class RankTransactionController extends GenericController<IRankTransaction> {
  private rankTransactionService: RankTransactionService;

  constructor(rankTransactionService: RankTransactionService) {
    super(rankTransactionService);
    this.rankTransactionService = rankTransactionService;
  }

  upgradeRankForUser = async (req: Request, res: Response) => {
    try {
      const { id } = jwt.decode(req.headers["authorization"]?.split(" ")[1] as string) as {
        id: string;
      };
      req.body.userID = id;
      const coin = req.body.coin;
      const response = await this.rankTransactionService.upgradeRankForUser(req.body, coin);
      res.status(200).json(responseWrapper("success", "Upgrade success", response));
    } catch (error) {
      res.status(500).json(responseWrapper("error", "Upgrade failed"));
    }
  };

  getTransactionByUserID = async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers["authorization"];
      if (!authHeader) {
        return res.status(200).json(responseWrapper(true, "No token provided", null));
      }
      const token = authHeader.split(" ")[1];
      const decoded = jwt.decode(token) as { id: string } | null;
      if (!decoded?.id) {
        return res.status(200).json(responseWrapper(true, "Invalid token", null));
      }
      const response = await this.rankTransactionService.getTransactionByUserID(decoded.id);
      return res
        .status(200)
        .json(responseWrapper(true, response ? "Active rank found" : "No active rank", response || null));
    } catch (error) {
      return res.status(200).json(responseWrapper(true, "No active package", null));
    }
  };
}
