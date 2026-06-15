using Dourt.IdentityServer.Application.Users;
using Dourt.IdentityServer.Application.Users.Commands;
using Dourt.IdentityServer.Application.Users.Queries;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace Dourt.IdentityServer.Web.Controllers;

[Authorize(Roles = "Admin")]
public class UsersController : ApiControllerBase
{
    [HttpGet]
    public async Task<ActionResult<Application.Common.Models.PagedResult<UserDto>>> GetUsers(
        [FromQuery] GetUsersQuery query)
    {
        return Ok(await Mediator.Send(query));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<UserDto>> GetUser([FromRoute] string id)
    {
        var user = await Mediator.Send(new GetUserQuery { Id = id });
        if (user == null) return NotFound();
        return Ok(user);
    }

    [HttpPost]
    public async Task<ActionResult<string>> CreateUser([FromBody] CreateUserCommand command)
    {
        command.UserId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
        command.IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var id = await Mediator.Send(command);
        return CreatedAtAction(nameof(GetUser), new { id }, id);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateUser([FromRoute] string id, [FromBody] UpdateUserCommand command)
    {
        command.Id = id;
        command.UserId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
        command.IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        await Mediator.Send(command);
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteUser([FromRoute] string id)
    {
        var command = new DeleteUserCommand
        {
            Id = id,
            UserId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty,
            IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString()
        };
        await Mediator.Send(command);
        return NoContent();
    }

    [HttpPost("{id}/lock")]
    public async Task<ActionResult> LockUser([FromRoute] string id, [FromBody] LockUserCommand command)
    {
        command.Id = id;
        command.UserId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
        command.IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        await Mediator.Send(command);
        return NoContent();
    }
}
