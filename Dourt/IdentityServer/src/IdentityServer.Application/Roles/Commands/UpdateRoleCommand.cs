using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Roles.Commands;

public class UpdateRoleCommand : IRequest, IAuditable
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string? IpAddress { get; set; }

    public string Action => "UpdateRole";
    public string EntityType => "Role";
    public string? EntityId => Id;
    public string? OldValues { get; set; }
    public string? NewValues => System.Text.Json.JsonSerializer.Serialize(new { Name });
}

public class UpdateRoleCommandHandler : IRequestHandler<UpdateRoleCommand>
{
    private readonly RoleManager<ApplicationRole> _roleManager;

    public UpdateRoleCommandHandler(RoleManager<ApplicationRole> roleManager)
    {
        _roleManager = roleManager;
    }

    public async Task Handle(UpdateRoleCommand request, CancellationToken cancellationToken)
    {
        var role = await _roleManager.FindByIdAsync(request.Id)
            ?? throw new KeyNotFoundException($"Role {request.Id} not found");

        request.OldValues = System.Text.Json.JsonSerializer.Serialize(new { role.Name });

        role.Name = request.Name;
        var result = await _roleManager.UpdateAsync(role);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Failed to update role: {string.Join(", ", result.Errors.Select(e => e.Description))}");
    }
}
