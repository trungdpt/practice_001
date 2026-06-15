using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Roles.Commands;

public class DeleteRoleCommand : IRequest, IAuditable
{
    public string Id { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string? IpAddress { get; set; }

    public string Action => "DeleteRole";
    public string EntityType => "Role";
    public string? EntityId => Id;
    public string? OldValues { get; set; }
    public string? NewValues => null;
}

public class DeleteRoleCommandHandler : IRequestHandler<DeleteRoleCommand>
{
    private readonly RoleManager<ApplicationRole> _roleManager;

    public DeleteRoleCommandHandler(RoleManager<ApplicationRole> roleManager)
    {
        _roleManager = roleManager;
    }

    public async Task Handle(DeleteRoleCommand request, CancellationToken cancellationToken)
    {
        var role = await _roleManager.FindByIdAsync(request.Id)
            ?? throw new KeyNotFoundException($"Role {request.Id} not found");

        request.OldValues = System.Text.Json.JsonSerializer.Serialize(new { role.Name });

        var result = await _roleManager.DeleteAsync(role);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Failed to delete role: {string.Join(", ", result.Errors.Select(e => e.Description))}");
    }
}
