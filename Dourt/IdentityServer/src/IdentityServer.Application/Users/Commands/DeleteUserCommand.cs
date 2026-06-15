using MediatR;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Users.Commands;

public class DeleteUserCommand : IRequest, IAuditable
{
    public string Id { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string? IpAddress { get; set; }

    public string Action => "DeleteUser";
    public string EntityType => "User";
    public string? EntityId => Id;
    public string? OldValues { get; set; }
    public string? NewValues => null;
    string? IAuditable.IpAddress => IpAddress;
}

public class DeleteUserCommandHandler : IRequestHandler<DeleteUserCommand>
{
    private readonly UserManager<ApplicationUser> _userManager;

    public DeleteUserCommandHandler(UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task Handle(DeleteUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _userManager.FindByIdAsync(request.Id)
            ?? throw new KeyNotFoundException($"User {request.Id} not found");

        request.OldValues = System.Text.Json.JsonSerializer.Serialize(new { user.Email, user.FullName, user.IsActive });

        user.IsActive = false;
        var result = await _userManager.UpdateAsync(user);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                $"Failed to deactivate user: {string.Join(", ", result.Errors.Select(e => e.Description))}");
    }
}
