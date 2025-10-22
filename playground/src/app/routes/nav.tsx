import { Avatar, Button, Input } from "@heroui/react";
import { useState } from "react";

export default function Nav() {
  const goBack = () => {
    console.log("goBack");
  };
  const goForward = () => {
    console.log("goForward");
  };
  const refresh = () => {
    console.log("refresh");
  };
  const home = () => {
    console.log("home");
  };
  const go = () => {
    console.log("go");
  };
  const [darkTheme, setDarkTheme] = useState(false);

  return (
    <div className="flex flex-row py-1 px-2 gap-1">
      <div className="flex flex-row gap-2">
        <Button
          isIconOnly
          color="default"
          variant="ghost"
          size="sm"
          onPress={() => {
            goBack();
          }}
        >
          <span className="icon-[material-symbols--chevron-left]" />
        </Button>
        <Button
          isIconOnly
          color="default"
          variant="ghost"
          size="sm"
          onPress={() => {
            goForward();
          }}
        >
          <span className="icon-[material-symbols--chevron-right]" />
        </Button>
        <Button
          isIconOnly
          color="default"
          variant="ghost"
          size="sm"
          onPress={() => {
            refresh();
          }}
        >
          <span className="icon-[material-symbols--refresh]" />
        </Button>
        <Button
          isIconOnly
          color="default"
          variant="ghost"
          size="sm"
          onPress={() => {
            home();
          }}
        >
          <span className="icon-[material-symbols--house]" />
        </Button>
      </div>
      <div className="flex-1">
        <Input
          v-model="url"
          startContent={
            <Avatar
              size="sm"
              src="//lf-developer-cdn.open-douyin.com/obj/open-platform-scm/developer/open_platform_master/product/favicon.ico"
            />
          }
          className="w-full"
          variant="faded"
          onKeyDown={() => {
            go();
          }}
          onBlur={() => {
            go();
          }}
        ></Input>
      </div>
      <Button
        color="default"
        variant="ghost"
        size="sm"
        onPress={() => {
          setDarkTheme(!darkTheme);
        }}
      />
    </div>
  );
}
