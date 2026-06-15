namespace Dourt.IdentityServer.Application.Common.Interfaces;

public interface IAuditable
{
    string UserId { get; }
    string Action { get; }
    string EntityType { get; }
    string? EntityId { get; }
    string? OldValues { get; }
    string? NewValues { get; }
    string? IpAddress { get; }
}
