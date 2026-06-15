using Dourt.IdentityServer.Application.Roles;
using Dourt.IdentityServer.Application.Roles.Commands;
using Dourt.IdentityServer.Application.Roles.Queries;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace Dourt.IdentityServer.Web.Controllers;

[Authorize(Roles = "Admin")]
public class RolesController : ApiControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<RoleDto>>> GetRoles([FromQuery] GetRolesQuery query)
    {
        return Ok(await Mediator.Send(query));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<RoleDto>> GetRole([FromRoute] string id)
    {
        var role = await Mediator.Send(new GetRoleQuery { Id = id });
        if (role == null) return NotFound();
        return Ok(role);
    }

    [HttpPost]
    public async Task<ActionResult<string>> CreateRole([FromBody] CreateRoleCommand command)
    {
        command.UserId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
        command.IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var id = await Mediator.Send(command);
        return CreatedAtAction(nameof(GetRole), new { id }, id);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateRole([FromRoute] string id, [FromBody] UpdateRoleCommand command)
    {
        command.Id = id;
        command.UserId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
        command.IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        await Mediator.Send(command);
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteRole([FromRoute] string id)
    {
        var command = new DeleteRoleCommand
        {
            Id = id,
            UserId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty,
            IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString()
        };
        await Mediator.Send(command);
        return NoContent();
    }
}
