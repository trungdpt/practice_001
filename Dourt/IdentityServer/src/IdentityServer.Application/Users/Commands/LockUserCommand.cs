using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Users.Commands;

public class LockUserCommand : IRequest, IAuditable
{
    public string Id { get; set; } = string.Empty;
    public bool Lock { get; set; } = true;
    public string UserId { get; set; } = string.Empty;
    public string? IpAddress { get; set; }

    public string Action => Lock ? "LockUser" : "UnlockUser";
    public string EntityType => "User";
    public string? EntityId => Id;
    public string? OldValues { get; set; }
    public string? NewValues => null;
    string? IAuditable.IpAddress => IpAddress;
}

public class LockUserCommandHandler : IRequestHandler<LockUserCommand>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public LockUserCommandHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task Handle(LockUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _userManager.FindByIdAsync(request.Id)
            ?? throw new KeyNotFoundException($"User {request.Id} not found");

        request.OldValues = System.Text.Json.JsonSerializer.Serialize(new { user.LockoutEnd });

        if (request.Lock)
        {
            await _userManager.SetLockoutEndDateAsync(user, DateTimeOffset.UtcNow.AddYears(100));
        }
        else
        {
            await _userManager.SetLockoutEndDateAsync(user, null);
            await _userManager.ResetAccessFailedCountAsync(user);
        }
    }
}
