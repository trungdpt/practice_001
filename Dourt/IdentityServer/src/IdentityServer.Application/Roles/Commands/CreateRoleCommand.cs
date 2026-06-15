using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Roles.Commands;

public class CreateRoleCommand : IRequest<string>, IAuditable
{
    public string Name { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string? IpAddress { get; set; }

    public string Action => "CreateRole";
    public string EntityType => "Role";
    public string? EntityId => null;
    public string? OldValues => null;
    public string? NewValues => System.Text.Json.JsonSerializer.Serialize(new { Name });
}

public class CreateRoleCommandHandler : IRequestHandler<CreateRoleCommand, string>
{
    private readonly RoleManager<ApplicationRole> _roleManager;

    public CreateRoleCommandHandler(RoleManager<ApplicationRole> roleManager)
    {
        _roleManager = roleManager;
    }

    public async Task<string> Handle(CreateRoleCommand request, CancellationToken cancellationToken)
    {
        var role = new ApplicationRole { Name = request.Name };
        var result = await _roleManager.CreateAsync(role);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Failed to create role: {string.Join(", ", result.Errors.Select(e => e.Description))}");

        return role.Id;
    }
}
