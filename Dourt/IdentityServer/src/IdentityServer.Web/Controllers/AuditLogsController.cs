using Dourt.IdentityServer.Application.AuditLogs;
using Dourt.IdentityServer.Application.AuditLogs.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Dourt.IdentityServer.Web.Controllers;

[Authorize(Roles = "Admin")]
public class AuditLogsController : ApiControllerBase
{
    [HttpGet]
    public async Task<ActionResult<Application.Common.Models.PagedResult<AuditLogDto>>> GetAuditLogs(
        [FromQuery] GetAuditLogsQuery query)
    {
        return Ok(await Mediator.Send(query));
    }

    [HttpGet("by-entity")]
    public async Task<ActionResult<List<AuditLogDto>>> GetAuditLogsByEntity(
        [FromQuery] GetAuditLogsByEntityQuery query)
    {
        return Ok(await Mediator.Send(query));
    }
}
