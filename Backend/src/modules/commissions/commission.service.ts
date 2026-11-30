import { GenericService } from "../../core/services/base.service";
import { ICommission } from "./commission.model";
import commissionModel from "./commission.model";
import { UserSql } from "../../models/sql";

const commissionIncludes = [
    { model: UserSql, as: "requestor" },
    { model: UserSql, as: "receiver" },
];

const mapCommission = (c: any) => {
    if (!c) return c;
    const plain = c.toJSON ? c.toJSON() : c;
    const rec = plain.receiver ?? plain.reciever;
    return {
        ...plain,
        receiver: rec,
        reciever: rec,
    };
};

export class commissionService extends GenericService<ICommission> {
    constructor() {
        super(commissionModel);
    }

    getCommissionByRequestorId = async (userId: string) => {
        if (!userId) {
            throw new Error("Invalid userId format");
        }
        const list = await commissionModel.findAll({
            where: { requestorId: userId } as any,
            include: commissionIncludes,
        });
        return list.map(mapCommission);
    }

    getCommissionByRecieverId = async (userId: string) => {
        if (!userId) {
            throw new Error("Invalid userId format");
        }
        const list = await commissionModel.findAll({
            where: { receiverId: userId } as any,
            include: commissionIncludes,
        });
        return list.map(mapCommission);
    }

    getCommissionById = async (commissionId: string) => {
        if (!commissionId) {
            throw new Error("Invalid commissionId format");
        }
        const c = await commissionModel.findByPk(commissionId, { include: commissionIncludes });
        return mapCommission(c);
    }

    saveCommission = async (commission: Partial<ICommission>) => {
        const created = await commissionModel.create(commission as any);
        const populated = await commissionModel.findByPk(created._id, { include: commissionIncludes });
        return mapCommission(populated ?? created);
    }

    rejectCommissionById = async (commissionId: string, message: string) => {
        if (!commissionId) {
            throw new Error("Invalid commissionId format");
        }
        const commission = await commissionModel.findByPk(commissionId);
        if (!commission) {
            throw new Error("Commission not found");
        }
        await commission.update({ accept: false, message });
        const updated = await commissionModel.findByPk(commissionId, { include: commissionIncludes });
        return mapCommission(updated);
    }

    acceptCommissionById = async (commissionId: string) => {
        if (!commissionId) {
            throw new Error("Invalid commissionId format");
        }
        const commission = await commissionModel.findByPk(commissionId);
        if (!commission) {
            throw new Error("Commission not found");
        }
        await commission.update({ accept: true, acceptanceDate: new Date(), progress: 1 });
        const updated = await commissionModel.findByPk(commissionId, { include: commissionIncludes });
        return mapCommission(updated);
    }

    updateProgressById = async (commissionId: string, progress: number, artworkUrl?: string) => {
        if (!commissionId) {
            throw new Error("Invalid commissionId format");
        }

        const commission = await commissionModel.findByPk(commissionId);
        if (!commission) {
            throw new Error("Commission not found");
        }

        let updateObj: Partial<ICommission> = { progress } as any;

        if (progress === 4) {
            updateObj = {
                ...updateObj,
                completionDate: new Date(),
                artworkUrl: artworkUrl,
            } as any;
        }

        await commission.update(updateObj as any);
        const updated = await commissionModel.findByPk(commissionId, { include: commissionIncludes });
        return mapCommission(updated);
    }
}
