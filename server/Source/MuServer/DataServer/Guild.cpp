#include "stdafx.h"
#include "Guild.h"
#include "GuildManager.h"
#include "QueryManager.h"
#include <string>
#include <random>
#include <sstream>
#include "ServerManager.h"
#include "SocketManager.h"
#include "Util.h"

CGuild gGuild;

CGuild::CGuild()
{

}

CGuild::~CGuild()
{

}

void CGuild::GDGuildCreateRecv(SDHP_GUILD_CREATE_RECV* lpMsg, int aIndex)
{
	SDHP_GUILD_CREATE_SEND pMsg;

	pMsg.header.set(0x07, 0x00, sizeof(pMsg));

	pMsg.result = 0;

	pMsg.flag = 1;

	pMsg.index = lpMsg->index;

	pMsg.GuildNumber = 0;

	TextField::Copy(pMsg.GuildName, lpMsg->GuildName);

	TextField::Copy(pMsg.Name, lpMsg->Name);

	memcpy(pMsg.Mark, lpMsg->Mark, sizeof(pMsg.Mark));

	if ((pMsg.result = gGuildManager.AddGuild(aIndex, lpMsg->GuildName, lpMsg->Name, lpMsg->Mark)) != 1)
	{
		gSocketManager.DataSend(aIndex, (BYTE*)&pMsg, sizeof(pMsg));

		return;
	}

	GUILD_INFO* lpGuildInfo = gGuildManager.GetGuildInfo(lpMsg->GuildName);

	GUILD_MEMBER_INFO* lpGuildMemberInfo = gGuildManager.GetGuildMemberInfo(lpMsg->Name);

	if (lpGuildInfo != 0 && lpGuildMemberInfo != 0)
	{
		pMsg.GuildNumber = lpGuildInfo->dwNumber;

		for (int n = 0; n < MAX_SERVER; n++)
		{
			if (gServerManager[n].CheckState() != false)
			{
				pMsg.flag = ((n == aIndex) ? 1 : 0);

				gSocketManager.DataSend(n, (BYTE*)&pMsg, sizeof(pMsg));
			}
		}

		gGuildManager.ConnectMember(lpMsg->Name, GetServerCodeByName(lpMsg->Name));

		this->DGGuildInfoSend(lpGuildInfo->dwNumber);

		this->DGGuildMemberInfoSend(lpMsg->GuildName, lpMsg->Name, lpGuildMemberInfo->btStatus, lpGuildMemberInfo->btServer);
	}
}

void CGuild::DGGuildMemberInfoSend(char* GuildName, char* Name, BYTE status, WORD server)
{
	SDHP_GUILD_MEMBER_INFO_SEND pMsg;

	pMsg.header.set(0x07, 0x05, sizeof(pMsg));

	TextField::CopyString(pMsg.GuildName, GuildName);

	TextField::CopyString(pMsg.Name, Name);

	pMsg.status = status;

	pMsg.server = server;

	for (int n = 0; n < MAX_SERVER; n++)
	{
		if (gServerManager[n].CheckState() != false)
		{
			gSocketManager.DataSend(n, (BYTE*)&pMsg, sizeof(pMsg));
		}
	}
}

void CGuild::DGGuildInfoSend(DWORD GuildNumber)
{
	GUILD_INFO* lpGuildInfo = gGuildManager.GetGuildInfo(GuildNumber);

	if (lpGuildInfo == 0)
	{
		return;
	}

	BYTE send[2048];

	SDHP_GUILD_INFO_SEND pMsg;

	pMsg.header.set(0x07, 0x09, 0);

	int size = sizeof(pMsg);

	pMsg.GuildNumber = lpGuildInfo->dwNumber;

	TextField::Copy(pMsg.GuildName, lpGuildInfo->szName);

	TextField::Copy(pMsg.GuildMaster, lpGuildInfo->szMaster);

	memcpy(pMsg.Mark, lpGuildInfo->arMark, sizeof(pMsg.Mark));

	TextField::Copy(pMsg.Notice, lpGuildInfo->szNotice);

	pMsg.score = lpGuildInfo->dwScore;

	pMsg.count = 0;

	SDHP_GUILD_MEMBER_INFO info;

	for (int n = 0; n < MAX_GUILD_MEMBER; n++)
	{
		GUILD_MEMBER_INFO* lpGuildMemberInfo = &lpGuildInfo->arGuildMember[n];

		if (lpGuildMemberInfo->IsEmpty() == false)
		{
			TextField::Copy(info.Name, lpGuildMemberInfo->szGuildMember);

			info.status = lpGuildMemberInfo->btStatus;

			info.server = lpGuildMemberInfo->btServer;

			memcpy(&send[size], &info, sizeof(info));

			size += sizeof(info);

			pMsg.count++;
		}
	}

	pMsg.header.size[0] = SET_NUMBERHB(size);

	pMsg.header.size[1] = SET_NUMBERLB(size);

	memcpy(send, &pMsg, sizeof(pMsg));

	for (int n = 0; n < MAX_SERVER; n++)
	{
		if (gServerManager[n].CheckState() != false)
		{
			gSocketManager.DataSend(n, send, size);
		}
	}
}

void CGuild::GDGuildDeleteRecv(SDHP_GUILD_DELETE_RECV* lpMsg, int aIndex)
{
	SDHP_GUILD_DELETE_SEND pMsg;

	pMsg.header.set(0x07, 0x01, sizeof(pMsg));

	pMsg.result = 0;

	pMsg.flag = 1;

	pMsg.index = lpMsg->index;

	TextField::Copy(pMsg.GuildName, lpMsg->GuildName);

	TextField::Copy(pMsg.Name, lpMsg->Name);

	if ((pMsg.result = gGuildManager.DelGuild(aIndex, lpMsg->GuildName)) != 1)
	{
		gSocketManager.DataSend(aIndex, (BYTE*)&pMsg, sizeof(pMsg));

		return;
	}

	for (int n = 0; n < MAX_SERVER; n++)
	{
		if (gServerManager[n].CheckState() != false)
		{
			pMsg.flag = ((n == aIndex) ? 1 : 0);

			gSocketManager.DataSend(n, (BYTE*)&pMsg, sizeof(pMsg));
		}
	}
}

void CGuild::GDGuildMemberDisconnectRecv(SDHP_GUILD_MEMBER_DISCONNECT_RECV* lpMsg)
{
	SDHP_GUILD_MEMBER_DISCONNECT_SEND pMsg;

	pMsg.header.set(0x07, 0x02, sizeof(pMsg));

	TextField::Copy(pMsg.GuildName, lpMsg->GuildName);

	TextField::Copy(pMsg.Name, lpMsg->Name);

	gGuildManager.DisconnectMember(lpMsg->Name);

	for (int n = 0; n < MAX_SERVER; n++)
	{
		if (gServerManager[n].CheckState() != false)
		{
			gSocketManager.DataSend(n, (BYTE*)&pMsg, sizeof(pMsg));
		}
	}
}

void CGuild::GDGuildMemberJoinRecv(SDHP_GUILD_MEMBER_JOIN_RECV* lpMsg, int aIndex)
{
	SDHP_GUILD_MEMBER_JOIN_SEND pMsg;

	pMsg.header.set(0x07, 0x03, sizeof(pMsg));

	pMsg.result = 0;

	pMsg.flag = 1;

	pMsg.index = lpMsg->index;

	TextField::Copy(pMsg.GuildName, lpMsg->GuildName);

	TextField::Copy(pMsg.Name, lpMsg->Name);

	pMsg.server = GetServerCodeByName(lpMsg->Name);

	if ((pMsg.result = gGuildManager.AddGuildMember(aIndex, lpMsg->GuildName, lpMsg->Name, 0, pMsg.server)) != 1)
	{
		gSocketManager.DataSend(aIndex, (BYTE*)&pMsg, sizeof(pMsg));

		return;
	}

	for (int n = 0; n < MAX_SERVER; n++)
	{
		if (gServerManager[n].CheckState() != false)
		{
			pMsg.flag = ((n == aIndex) ? 1 : 0);

			gSocketManager.DataSend(n, (BYTE*)&pMsg, sizeof(pMsg));
		}
	}
}

void CGuild::GDGuildMemberDeleteRecv(SDHP_GUILD_MEMBER_DELETE_RECV* lpMsg, int aIndex)
{
	SDHP_GUILD_MEMBER_DELETE_SEND pMsg;

	pMsg.header.set(0x07, 0x04, sizeof(pMsg));

	pMsg.result = 0;

	pMsg.flag = 1;

	pMsg.index = lpMsg->index;

	TextField::Copy(pMsg.GuildName, lpMsg->GuildName);

	TextField::Copy(pMsg.Name, lpMsg->Name);

	// El nombre lo eligió el cliente: sólo se expulsa a un miembro del guild que
	// pide la expulsión. DelGuildMember busca en todos los guilds, así que sin esto
	// un master podía sacar a cualquiera de cualquier guild. 3 = no es miembro.
	GUILD_INFO* lpMemberGuild = gGuildManager.GetMemberGuildInfo(lpMsg->Name);

	if (lpMemberGuild == 0 || TextName::Equals(lpMemberGuild->szName, lpMsg->GuildName) == false)
	{
		pMsg.result = 3;

		gSocketManager.DataSend(aIndex, (BYTE*)&pMsg, sizeof(pMsg));

		return;
	}


    // A guild master must not be removed
    // through a normal member deletion request.

    if (TextName::Equals(
        lpMemberGuild->szMaster,
        lpMsg->Name
    ))
    {
        pMsg.result = 3;

        gSocketManager.DataSend(
            aIndex,
            (BYTE*)&pMsg,
            sizeof(pMsg)
        );

        return;
    }

    if ((pMsg.result = gGuildManager.DelGuildMember(aIndex, lpMsg->Name)) != 1)
	{
		gSocketManager.DataSend(aIndex, (BYTE*)&pMsg, sizeof(pMsg));

		return;
	}

	for (int n = 0; n < MAX_SERVER; n++)
	{
		if (gServerManager[n].CheckState() != false)
		{
			pMsg.flag = ((n == aIndex) ? 1 : 0);

			gSocketManager.DataSend(n, (BYTE*)&pMsg, sizeof(pMsg));
		}
	}
}



#ifdef MYSQL

static std::string NewAdminGuildClaimToken()
{
    std::random_device rd;
    std::ostringstream out;

    out << std::hex;

    for (int n = 0; n < 8; n++)
    {
        out.width(8);
        out.fill('0');
        out << static_cast<unsigned int>(rd());
    }

    return out.str();
}

static void FinishAdminGuildRequest(
    const std::string& id,
    const std::string& claim,
    const char* status,
    const char* afterGuild,
    const char* error
)
{
    gQueryManager.ExecUpdateQuery(
        "UPDATE AdminGuildChangeQueue "
        "SET Status='%s', "
        "AfterGuild=NULLIF('%s',''), "
        "ErrorMessage=NULLIF('%s',''), "
        "AppliedAt=NOW() "
        "WHERE ID=CAST('%s' AS UNSIGNED) "
        "AND Status='processing' "
        "AND ClaimToken='%s'",
        status,
        afterGuild,
        error,
        id.c_str(),
        claim.c_str()
    );

    gQueryManager.Close();
}


static bool AdminGuildClaimHealthy = true;

static bool SetAdminGuildClaim(
    const std::string& claim
)
{
    if (!AdminGuildClaimHealthy)
    {
        return false;
    }

    bool ok = gQueryManager.ExecUpdateQuery(
        "SET @AdminGuildClaimToken='%s'",
        claim.c_str()
    );

    gQueryManager.Close();

    return ok;
}

static bool ClearAdminGuildClaim()
{
    bool ok = gQueryManager.ExecUpdateQuery(
        "SET @AdminGuildClaimToken=NULL"
    );

    gQueryManager.Close();

    if (!ok)
    {
        AdminGuildClaimHealthy = false;
    }

    return ok;
}

static void ProcessAdminGuildRequest(
    SDHP_GUILD_MEMBER_GET_INFO_RECV* msg,
    int serverIndex
)
{
    if (!AdminGuildClaimHealthy)
    {
        return;
    }

    char idValue[32] = {};
    char operation[16] = {};
    char target[33] = {};
    char before[33] = {};

    if (msg->AdminGuildAccount[0] == 0 ||
        msg->Name[0] == 0)
    {
        return;
    }

    // Confirm account ownership and obtain
    // the oldest pending request.

    if (!gQueryManager.ExecResultQuery(
        "SELECT CAST(Q.ID AS CHAR) AS RequestID, "
        "Q.Operation, "
        "COALESCE(Q.TargetGuild,'') AS TargetGuild, "
        "COALESCE(Q.BeforeGuild,'') AS BeforeGuild "
        "FROM AdminGuildChangeQueue Q "
        "INNER JOIN `Character` C "
        "ON C.Name=Q.CharacterName "
        "AND C.AccountID=Q.AccountID "
        "WHERE Q.AccountID='%s' "
        "AND Q.CharacterName='%s' "
        "AND Q.Status='pending' "
        "ORDER BY Q.ID LIMIT 1",
        msg->AdminGuildAccount,
        msg->Name
    ) || !gQueryManager.Fetch())
    {
        gQueryManager.Close();
        return;
    }

    gQueryManager.GetAsString(
        "RequestID",idValue,sizeof(idValue)
    );

    gQueryManager.GetAsString(
        "Operation",operation,sizeof(operation)
    );

    gQueryManager.GetAsString(
        "TargetGuild",target,sizeof(target)
    );

    gQueryManager.GetAsString(
        "BeforeGuild",before,sizeof(before)
    );

    gQueryManager.Close();

    const std::string id(idValue);

    if (id.empty() ||
        id.find_first_not_of("0123456789") !=
            std::string::npos)
    {
        return;
    }

    const std::string claim =
        NewAdminGuildClaimToken();

    // Claim the pending request.

    if (!gQueryManager.ExecUpdateQuery(
        "UPDATE AdminGuildChangeQueue "
        "SET Status='processing',ProcessingAt=NOW(), "
        "ClaimToken='%s' "
        "WHERE ID=CAST('%s' AS UNSIGNED) "
        "AND Status='pending'",
        claim.c_str(),
        id.c_str()
    ))
    {
        gQueryManager.Close();
        return;
    }

    gQueryManager.Close();

    // Confirm that the request was claimed.

    if (!gQueryManager.ExecResultQuery(
        "SELECT ID FROM AdminGuildChangeQueue "
        "WHERE ID=CAST('%s' AS UNSIGNED) "
        "AND Status='processing' "
        "AND ClaimToken='%s'",
        id.c_str(),
        claim.c_str()
    ) || !gQueryManager.Fetch())
    {
        gQueryManager.Close();
        return;
    }

    gQueryManager.Close();

    GUILD_INFO* current =
        gGuildManager.GetMemberGuildInfo(msg->Name);

    if (strcmp(operation,"join") == 0)
    {
        if (current != 0)
        {
            FinishAdminGuildRequest(
                id,claim,"failed",
                current->szName,
                "ALREADY_IN_GUILD"
            );
            return;
        }

        if (strlen(target) == 0 ||
            strlen(target) >= GUILD_NAME_BUFFER)
        {
            FinishAdminGuildRequest(
                id,claim,"failed","",
                "INVALID_GUILD_NAME"
            );
            return;
        }

        GUILD_INFO* guild =
            gGuildManager.GetGuildInfo(target);

        if (guild == 0)
        {
            FinishAdminGuildRequest(
                id,claim,"failed","",
                "GUILD_NOT_FOUND"
            );
            return;
        }

        // Read the guild master's account level.

        int masterLevel = -1;

        if (gQueryManager.ExecResultQuery(
            "SELECT M.AccountLevel "
            "FROM `Character` C "
            "INNER JOIN MEMB_INFO M "
            "ON M.memb___id=C.AccountID "
            "WHERE C.Name='%s' LIMIT 1",
            guild->szMaster
        ) && gQueryManager.Fetch())
        {
            masterLevel =
                gQueryManager.GetAsInteger(
                    "AccountLevel"
                );
        }

        gQueryManager.Close();

        if (masterLevel < 0 || masterLevel >= 4)
        {
            FinishAdminGuildRequest(
                id,claim,"failed","",
                "INVALID_MASTER_ACCOUNT_LEVEL"
            );
            return;
        }

        int maxUsers =
            msg->AdminGuildMaxUsers[masterLevel];

        if (maxUsers > MAX_GUILD_MEMBER)
            maxUsers = MAX_GUILD_MEMBER;

        if (maxUsers < 1 ||
            guild->GetMemberCount() >= maxUsers)
        {
            FinishAdminGuildRequest(
                id,claim,"failed","",
                "GUILD_FULL"
            );
            return;
        }

        if (!SetAdminGuildClaim(claim))
        {
            FinishAdminGuildRequest(
                id,claim,"failed","",
                "GUILD_CLAIM_SETUP_FAILED"
            );
            return;
        }

        BYTE result =
            gGuildManager.AddGuildMember(
                serverIndex,
                guild->szName,
                msg->Name,
                0,
                GetServerCodeByName(msg->Name)
            );

        ClearAdminGuildClaim();

        if (result == 1)
        {
            // Completed atomically by
            // AdminGuildJoinAtomic.
        }
        else
        {
            FinishAdminGuildRequest(
                id,claim,"failed","",
                "GUILD_JOIN_FAILED"
            );
        }

        return;
    }

    if (strcmp(operation,"leave") == 0)
    {
        if (current == 0)
        {
            FinishAdminGuildRequest(
                id,claim,"failed","",
                "NOT_IN_GUILD"
            );
            return;
        }

        if (!TextName::Equals(
            current->szName,before
        ))
        {
            FinishAdminGuildRequest(
                id,claim,"failed",
                current->szName,
                "GUILD_CHANGED"
            );
            return;
        }

        if (TextName::Equals(
            current->szMaster,msg->Name
        ))
        {
            FinishAdminGuildRequest(
                id,claim,"failed",
                current->szName,
                "GUILD_MASTER_CANNOT_LEAVE"
            );
            return;
        }

        char previousGuild[GUILD_NAME_BUFFER] = {};

        TextField::CopyString(
            previousGuild,
            current->szName
        );

        if (!SetAdminGuildClaim(claim))
        {
            FinishAdminGuildRequest(
                id,claim,"failed",
                previousGuild,
                "GUILD_CLAIM_SETUP_FAILED"
            );
            return;
        }

        BYTE result =
            gGuildManager.DelGuildMember(
                serverIndex,msg->Name
            );

        ClearAdminGuildClaim();

        if (result != 1)
        {
            FinishAdminGuildRequest(
                id,claim,"failed",
                previousGuild,
                "GUILD_LEAVE_FAILED"
            );
            return;
        }

        // Broadcast the existing member removal packet.

        SDHP_GUILD_MEMBER_DELETE_SEND response = {};

        response.header.set(
            0x07,0x04,sizeof(response)
        );

        response.result = 1;
        response.flag = 0;
        response.index = 0;

        TextField::CopyString(
            response.GuildName,
            previousGuild
        );

        TextField::CopyString(
            response.Name,msg->Name
        );

        for (int n = 0; n < MAX_SERVER; n++)
        {
            if (gServerManager[n].CheckState())
            {
                gSocketManager.DataSend(
                    n,
                    (BYTE*)&response,
                    sizeof(response)
                );
            }
        }

        // Completed atomically by
        // AdminGuildLeaveAtomic.

        return;
    }

    FinishAdminGuildRequest(
        id,claim,"failed","",
        "INVALID_OPERATION"
    );
}

#endif

void CGuild::GDGuildMemberGetInfoRecv(SDHP_GUILD_MEMBER_GET_INFO_RECV* lpMsg, int aIndex)
{
#ifdef MYSQL
    if (lpMsg->AdminGuildAllowed == 1)
    {
        ProcessAdminGuildRequest(lpMsg,aIndex);
    }
#endif

	GUILD_INFO* lpGuildInfo = gGuildManager.GetMemberGuildInfo(lpMsg->Name);

	GUILD_MEMBER_INFO* lpGuildMemberInfo = gGuildManager.GetGuildMemberInfo(lpMsg->Name);

	if (lpGuildInfo == 0 || lpGuildMemberInfo == 0)
	{
		return;
	}

	gGuildManager.ConnectMember(lpMsg->Name, GetServerCodeByName(lpMsg->Name));

	this->DGGuildInfoSend(lpGuildInfo->dwNumber);

	this->DGGuildMemberInfoSend(lpGuildInfo->szName, lpMsg->Name, lpGuildMemberInfo->btStatus, lpGuildMemberInfo->btServer);
}

void CGuild::GDGuildScoreUpdateRecv(SDHP_GUILD_SCORE_UPDATE_RECV* lpMsg)
{
	if (gGuildManager.SetGuildScore(lpMsg->GuildName, lpMsg->score) != 0)
	{
		SDHP_GUILD_SCORE_UPDATE_SEND pMsg;

		pMsg.header.set(0x07, 0x06, sizeof(pMsg));

		TextField::Copy(pMsg.GuildName, lpMsg->GuildName);

		pMsg.score = lpMsg->score;

		for (int n = 0; n < MAX_SERVER; n++)
		{
			if (gServerManager[n].CheckState() != false)
			{
				gSocketManager.DataSend(n, (BYTE*)&pMsg, sizeof(pMsg));
			}
		}
	}
}

void CGuild::GDGuildGlobalChatRecv(SDHP_GUILD_GLOBAL_CHAT_RECV* lpMsg)
{
	SDHP_GUILD_GLOBAL_CHAT_SEND pMsg;

	pMsg.header.set(0x07, 0x07, sizeof(pMsg));

	TextField::Copy(pMsg.GuildName, lpMsg->GuildName);

	TextField::Copy(pMsg.Name, lpMsg->Name);

	memcpy(pMsg.message, lpMsg->message, sizeof(pMsg.message));

	for (int n = 0; n < MAX_SERVER; n++)
	{
		if (gServerManager[n].CheckState() != false)
		{
			gSocketManager.DataSend(n, (BYTE*)&pMsg, sizeof(pMsg));
		}
	}
}

void CGuild::GDGuildGlobalNoticeRecv(SDHP_GUILD_GLOBAL_NOTICE_RECV* lpMsg)
{
	if (gGuildManager.SetGuildNotice(lpMsg->GuildName, lpMsg->message) != 0)
	{
		SDHP_GUILD_GLOBAL_NOTICE_SEND pMsg;

		pMsg.header.set(0x07, 0x08, sizeof(pMsg));

		TextField::Copy(pMsg.GuildName, lpMsg->GuildName);

		memcpy(pMsg.message, lpMsg->message, sizeof(pMsg.message));

		for (int n = 0; n < MAX_SERVER; n++)
		{
			if (gServerManager[n].CheckState() != false)
			{
				gSocketManager.DataSend(n, (BYTE*)&pMsg, sizeof(pMsg));
			}
		}
	}
}