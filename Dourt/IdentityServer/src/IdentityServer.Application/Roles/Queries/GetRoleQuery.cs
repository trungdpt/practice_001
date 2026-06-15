using MediatR;

namespace Dourt.IdentityServer.Application.Roles.Queries;

public class GetRoleQuery : IRequest<RoleDto?>
{
    public string Id { get; set; } = string.Empty;
}

public class GetRoleQueryHandler : IRequestHandler<GetRoleQuery, RoleDto?>
{
    private readonly RoleManager<ApplicationRole> _roleManager;

    public GetRoleQueryHandler(RoleManager<ApplicationRole> roleManager)
    {
        _roleManager = roleManager;
    }

    public async Task<RoleDto?> Handle(GetRoleQuery request, CancellationToken cancellationToken)
    {
        var role = await _roleManager.FindByIdAsync(request.Id);
        if (role == null) return null;

        return new RoleDto
        {
            Id = role.Id,
            Name = role.Name ?? string.Empty
        };
    }
}
