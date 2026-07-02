import { execa } from "execa";
import { input, confirm } from "@inquirer/prompts";
import chalk from "chalk";
import ora from "ora";

async function run(command, args) {
    const spinner = ora(`${command} ${args.join(" ")}`).start();

    try {
        await execa(command, args, {
            stdio: "inherit",
        });

        spinner.succeed();
    } catch (err) {
        spinner.fail();
        process.exit(1);
    }
}

async function main() {
    console.clear();

    console.log(chalk.cyan.bold("🚀 Git Deploy\n"));

    await run("npm", ["run", "build"]);
    await run("npm", ["run", "lint"]);
    await run("npm", ["run", "format"]);

    await run("git", ["add", "."]);

    const message = await input({
        message: "Commit message:",
        validate: (value) =>
            value.trim().length > 0 || "Commit message cannot be empty",
    });

    const branch = (
        await execa("git", ["branch", "--show-current"])
    ).stdout.trim();

    console.log(chalk.blue(`\nCurrent branch: ${branch}\n`));

    const push = await confirm({
        message: "Push changes?",
        default: true,
    });

    if (!push) {
        console.log(chalk.red("Cancelled."));
        process.exit(0);
    }

    await run("git", ["commit", "-m", message]);
    await run("git", ["push", "origin", branch]);

    console.log(chalk.green.bold("\n✅ Success!\n"));
}

main();
