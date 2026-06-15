using Microsoft.Extensions.Logging;
using OpenIddict.Abstractions;

namespace Dourt.IdentityServer.Infrastructure.Data;

public class OpenIddictSeed
{
    public static async Task SeedAsync(
        IOpenIddictApplicationManager appManager,
        IOpenIddictScopeManager scopeManager,
        ILogger<OpenIddictSeed> logger)
    {
        if (await scopeManager.FindByNameAsync("admin-api") == null)
        {
            await scopeManager.CreateAsync(new OpenIddictScopeDescriptor
            {
                Name = "admin-api",
                DisplayName = "Admin API",
                Resources = { "admin-api" }
            });
            logger.LogInformation("Created scope: admin-api");
        }

        var angularClientId = "dourt-admin";
        if (await appManager.FindByClientIdAsync(angularClientId) == null)
        {
            await appManager.CreateAsync(new OpenIddictApplicationDescriptor
            {
                ClientId = angularClientId,
                DisplayName = "Dourt Admin SPA",
                RedirectUris = { new Uri("http://localhost:4200/callback") },
                PostLogoutRedirectUris = { new Uri("http://localhost:4200") },
                ClientType = OpenIddictConstants.ClientTypes.Public,
                Permissions =
                {
                    OpenIddictConstants.Permissions.Endpoints.Token,
                    OpenIddictConstants.Permissions.Endpoints.Authorization,
                    OpenIddictConstants.Permissions.Endpoints.EndSession,
                    OpenIddictConstants.Permissions.GrantTypes.AuthorizationCode,
                    OpenIddictConstants.Permissions.GrantTypes.Password,
                    OpenIddictConstants.Permissions.GrantTypes.RefreshToken,
                    OpenIddictConstants.Permissions.Scopes.Email,
                    OpenIddictConstants.Permissions.Scopes.Profile,
                    OpenIddictConstants.Permissions.Scopes.Roles,
                    OpenIddictConstants.Permissions.Prefixes.Scope + "admin-api"
                }
            });
            logger.LogInformation("Created client: {ClientId}", angularClientId);
        }
    }
}
