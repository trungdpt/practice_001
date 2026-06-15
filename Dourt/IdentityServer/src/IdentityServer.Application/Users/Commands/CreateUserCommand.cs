using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Users.Commands;

public class CreateUserCommand : IRequest<string>, IAuditable
{
    public string UserName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string? FullName { get; set; }
    public IList<string> Roles { get; set; } = [];
    public string UserId { get; set; } = string.Empty;
    public string? IpAddress { get; set; }

    public string Action => "CreateUser";
    public string EntityType => "User";
    public string? EntityId => null;
    public string? OldValues => null;
    public string? NewValues => System.Text.Json.JsonSerializer.Serialize(new { UserName, Email, FullName, Roles });
    string? IAuditable.IpAddress => IpAddress;
}

public class CreateUserCommandHandler : IRequestHandler<CreateUserCommand, string>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public CreateUserCommandHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task<string> Handle(CreateUserCommand request, CancellationToken cancellationToken)
    {
        var user = new ApplicationUser
        {
            UserName = request.UserName,
            Email = request.Email,
            FullName = request.FullName,
            IsActive = true,
            CreatedAt = DateTimeOffset.UtcNow
        };

        var result = await _userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Failed to create user: {string.Join(", ", result.Errors.Select(e => e.Description))}");

        if (request.Roles.Count > 0)
        {
            var roleResult = await _userManager.AddToRolesAsync(user, request.Roles);
            if (!roleResult.Succeeded)
                throw new InvalidOperationException(
                    $"Failed to assign roles: {string.Join(", ", roleResult.Errors.Select(e => e.Description))}");
        }

        return user.Id;
    }
}
