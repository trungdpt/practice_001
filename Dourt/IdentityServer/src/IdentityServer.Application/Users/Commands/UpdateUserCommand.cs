using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Users.Commands;

public class UpdateUserCommand : IRequest, IAuditable
{
    public string Id { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? FullName { get; set; }
    public string? AvatarUrl { get; set; }
    public bool? IsActive { get; set; }
    public IList<string>? Roles { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string? IpAddress { get; set; }

    public string Action => "UpdateUser";
    public string EntityType => "User";
    public string? EntityId => Id;
    public string? OldValues { get; set; }
    public string? NewValues => System.Text.Json.JsonSerializer.Serialize(new { Email, FullName, AvatarUrl, IsActive, Roles });
    string? IAuditable.IpAddress => IpAddress;
}

public class UpdateUserCommandHandler : IRequestHandler<UpdateUserCommand>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public UpdateUserCommandHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task Handle(UpdateUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _userManager.FindByIdAsync(request.Id)
            ?? throw new KeyNotFoundException($"User {request.Id} not found");

        request.OldValues = System.Text.Json.JsonSerializer.Serialize(new
        {
            user.Email,
            user.FullName,
            user.AvatarUrl,
            user.IsActive,
            CurrentRoles = await _userManager.GetRolesAsync(user)
        });

        if (request.Email != null) user.Email = request.Email;
        if (request.FullName != null) user.FullName = request.FullName;
        if (request.AvatarUrl != null) user.AvatarUrl = request.AvatarUrl;
        if (request.IsActive.HasValue) user.IsActive = request.IsActive.Value;

        var result = await _userManager.UpdateAsync(user);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Failed to update user: {string.Join(", ", result.Errors.Select(e => e.Description))}");

        if (request.Roles != null)
        {
            var currentRoles = await _userManager.GetRolesAsync(user);
            await _userManager.RemoveFromRolesAsync(user, currentRoles);
            await _userManager.AddToRolesAsync(user, request.Roles);
        }
    }
}
